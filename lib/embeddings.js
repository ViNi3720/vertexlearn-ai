import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
//ak text ke liye (sawal ke liye)
export async function embedText(text) {
  const result = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: { outputDimensionality: 768 },
  });
  return result.embeddings[0].values; // ak he text tha isliye phla item tha
}

//multiple text ke liye
export async function embedMany(texts) {
  const result = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: texts,
    config: { outputDimensionality: 768 },
  });
  return result.embeddings.map((e) => {
    e.values;
  });
}
