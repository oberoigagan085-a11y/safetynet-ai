import { NextResponse } from "next/server";
import { getActiveIncidents } from "@/lib/db";
import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function GET() {
  try {
    const activeIncidents = await getActiveIncidents();

    if (activeIncidents.length === 0) {
      return NextResponse.json({
        summaryText: "No active community reports. The area appears safe.",
        emergingRisks: [],
        generalPrecautions: ["Stay aware of your surroundings."],
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        summaryText: "Community reporting active, but AI Brief is unavailable (Missing API Key).",
        emergingRisks: ["Pending AI Analysis"],
        generalPrecautions: ["Please exercise general caution based on reports below."],
      });
    }

    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        summaryText: { type: Type.STRING, description: "A 2-sentence summary of the current safety situation based strictly on the provided reports." },
        emergingRisks: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Max 3 short bullet points of specific emerging trends." },
        generalPrecautions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Max 2 general safety precautions." },
      },
      required: ["summaryText", "emergingRisks", "generalPrecautions"],
    };

    const prompt = `Synthesize a community safety brief based STRICTLY on the following active incidents. Do not hallucinate external facts. 
Frame this as "community-reported trends".
Active Incidents:
${JSON.stringify(activeIncidents.map(i => ({ title: i.title, severity: i.severity, riskExplanation: i.riskExplanation })))}
`;

    const result = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    const brief = JSON.parse(result.text || "{}");
    return NextResponse.json(brief);
  } catch (error) {
    console.error("Safety Brief Error:", error);
    return NextResponse.json({
      summaryText: "Unable to generate AI safety brief at this time.",
      emergingRisks: [],
      generalPrecautions: [],
    }, { status: 500 });
  }
}
