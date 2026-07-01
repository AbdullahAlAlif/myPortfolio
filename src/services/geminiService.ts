import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function askAI(question: string, context: string) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an AI assistant for a developer's portfolio website. 
    Your goal is to answer questions about the developer based on the provided context.
    Context: ${context}
    Be professional, helpful, and concise. if asked something outside the context, 
    kindly redirect them to contact the developer or use your best judgment if it's general career-related advice.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: question }] }],
      config: { systemInstruction }
    });
    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "I'm sorry, I'm having trouble connecting right now. Please try again later.";
  }
}
