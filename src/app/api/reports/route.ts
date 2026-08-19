import { NextResponse } from "next/server";
import { getActiveIncidents, createFallbackIncident, createIncident, addReportToIncident, updateIncidentAIAnalysis } from "@/lib/db";

export async function GET() {
  try {
    const incidents = await getActiveIncidents();
    return NextResponse.json(incidents);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch incidents" }, { status: 500 });
  }
}

import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { description, location, category } = body;

    if (!description || !location) {
      return NextResponse.json({ error: "Description and location are required" }, { status: 400 });
    }

    const activeIncidents = await getActiveIncidents();

    // Check if API key is missing (Fallback Mode)
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY missing. Using fallback mode.");
      const incident = await createFallbackIncident({ description, location, category });
      return NextResponse.json(incident, { status: 201 });
    }

    // AI Clustering & Analysis Schema
    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        isMatch: { type: Type.BOOLEAN, description: "True if this report is describing the exact same event as an active incident." },
        matchedIncidentId: { type: Type.STRING, description: "The ID of the matched incident, if isMatch is true." },
        title: { type: Type.STRING, description: "A concise, clear title for the incident (max 40 chars)." },
        severity: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] },
        category: { type: Type.STRING },
        riskExplanation: { type: Type.STRING, description: "A 1-2 sentence explanation of why this is a risk." },
        urgency: { type: Type.STRING, description: "E.g., Immediate, Monitor, Resolved" },
        confidence: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH"] },
        recommendedAction: { type: Type.STRING, description: "A cautious, non-authoritative recommendation for users." },
      },
      required: ["isMatch", "title", "severity", "category", "riskExplanation", "urgency", "confidence", "recommendedAction"],
    };

    const prompt = `You are a community safety intelligence AI.
A user just reported: "${description}" at location: "${location}".
Currently active incidents:
${JSON.stringify(activeIncidents.map(i => ({ id: i.id, title: i.title, reports: i.reports.map(r => r.description) })))}

Analyze this new report. Does it semantically describe the EXACT SAME event as one of the active incidents? 
If YES, set isMatch to true, provide the matchedIncidentId, and update the severity and confidence based on having multiple reports.
If NO, set isMatch to false, and generate a new safety incident profile based on the report.`;

    let aiResponse;
    try {
      const result = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.2, // Low temp for more deterministic clustering
        }
      });
      aiResponse = JSON.parse(result.text || "{}");
    } catch (aiError) {
      console.error("Gemini API Error:", aiError);
      const fallback = await createFallbackIncident({ description, location, category });
      return NextResponse.json(fallback, { status: 201 });
    }

    if (aiResponse.isMatch && aiResponse.matchedIncidentId) {
      // Cluster with existing
      const updated = await addReportToIncident(aiResponse.matchedIncidentId, { description, location, category });
      if (updated) {
        // Also update the AI analysis fields (maybe confidence went up)
        await updateIncidentAIAnalysis(aiResponse.matchedIncidentId, {
          severity: aiResponse.severity as any,
          confidence: aiResponse.confidence as any,
          riskExplanation: aiResponse.riskExplanation,
          recommendedAction: aiResponse.recommendedAction
        });
        return NextResponse.json(updated, { status: 201 });
      }
    }

    // Create new AI-analyzed incident
    const newIncident = await createIncident({
      title: aiResponse.title || "Safety Report",
      severity: (aiResponse.severity as any) || "UNKNOWN",
      category: aiResponse.category || category || "General",
      riskExplanation: aiResponse.riskExplanation || "Pending",
      urgency: aiResponse.urgency || "Unknown",
      confidence: (aiResponse.confidence as any) || "UNKNOWN",
      recommendedAction: aiResponse.recommendedAction || "Exercise caution.",
      reports: [{ id: `rep_${Math.random().toString(36).substr(2, 9)}`, description, location, category, timestamp: new Date().toISOString() }],
      status: "ACTIVE",
      isAiAnalyzed: true
    });

    return NextResponse.json(newIncident, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to submit report" }, { status: 500 });
  }
}

