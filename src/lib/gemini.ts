import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeMeetingContext(transcript: string, preferredLanguage: string = 'ko') {
  const model = "gemini-3-flash-preview";
  const prompt = `
    Analyze the following meeting transcript and provide:
    1. A concise summary.
    2. Key decisions made.
    3. Action items with assignees and due dates.
    4. Overall team sentiment analysis.
    
    Transcript:
    ${transcript}
    
    Return the result in JSON format with keys: summary, decisions, actionItems (array of {task, assignee, dueDate}), sentiment.
    IMPORTANT: The values in the JSON MUST be written in the language code: ${preferredLanguage}.
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
}

export async function getFacilitatorAdvice(transcript: string, currentAgenda: string) {
  const model = "gemini-3-flash-preview";
  const prompt = `
    You are an AI Facilitator for a team meeting. 
    Current Agenda: ${currentAgenda}
    Recent Transcript: ${transcript}
    
    Based on the transcript, provide a short, helpful intervention (max 2 sentences).
    If the discussion is off-topic, guide them back.
    If someone is too quiet, suggest involving them.
    If the sentiment is getting negative, suggest a break or a positive shift.
    If everything is fine, just say "The discussion is flowing well."
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text;
  } catch (error) {
    console.error("Facilitator Error:", error);
    return "Keep up the good work!";
  }
}

export async function translateText(text: string, targetLanguage: string): Promise<string> {
  if (!text.trim() || targetLanguage === 'ko') return text;
  
  const model = "gemini-3-flash-preview";
  const prompt = `Translate the following text to ${targetLanguage}. Return ONLY the translated text without any quotes or extra formatting. Maintain the original tone and context.\n\nText: "${text}"`;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Translation Error:", error);
    return text;
  }
}

export async function analyzeSentiment(text: string): Promise<'positive' | 'neutral' | 'negative'> {
  const model = "gemini-3-flash-preview";
  const prompt = `
    Analyze the sentiment of the following text spoken in a meeting.
    Respond with EXACTLY ONE WORD from this list: positive, neutral, negative.
    Text: "${text}"
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
    });
    const res = response.text?.toLowerCase().trim() || "";
    if (res.includes("positive")) return "positive";
    if (res.includes("negative")) return "negative";
    return "neutral";
  } catch (error) {
    console.error("Sentiment Analysis Error:", error);
    return "neutral";
  }
}
