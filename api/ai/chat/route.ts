import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

// The client automatically picks up GEMINI_API_KEY from process.env
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { prompt } = await request.json();

    console.log("AI Request: Using @google/genai with gemini-3-flash-preview...");

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        role: "user",
        parts: [{ text: `You are a project assistant. Question: ${prompt}` }]
      }],
    });

    // Extract text from the new SDK response format
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text || "No response from AI";

    console.log("AI Success: Content generated.");
    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("--- NEW SDK ERROR ---");
    console.error("Message:", error.message || error);
    console.error("-----------------------");

    return NextResponse.json({ 
      message: "AI Error: " + (error.message || "Failed to communicate with AI") 
    }, { status: 500 });
  }
}
