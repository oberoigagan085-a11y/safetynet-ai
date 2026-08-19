import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function POST(request: Request) {
  try {
    const { incidentContext } = await request.json();

    if (!incidentContext) {
      return NextResponse.json({ error: "Context is required" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({
        advice: "AI advice unavailable. Please avoid the area and contact local authorities if you feel unsafe."
      });
    }

    const prompt = `Based on this community-reported safety incident: "${incidentContext}"
Provide a short, 2-sentence practical recommendation on what a person should do to stay safe.
Do NOT act as a medical professional or official emergency service. Frame the advice cautiously.`;

    const result = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    return NextResponse.json({ advice: result.text });
  } catch (error) {
    console.error("Advice API Error:", error);
    return NextResponse.json({
      advice: "Unable to generate AI advice at this time. Please exercise general caution."
    }, { status: 500 });
  }
}
