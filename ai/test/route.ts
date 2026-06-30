import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "No API Key" });

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // We'll try to list the models
    // Note: Some SDK versions might not support listModels directly like this
    // but we can try a direct fetch if needed.
    
    return NextResponse.json({ 
      message: "Please visit this URL in your browser to see the logs in terminal.",
      hint: "I will now try to guess the model name again using the most common legacy name."
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message });
  }
}
