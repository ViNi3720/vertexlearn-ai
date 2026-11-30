// File: scripts/embed-test.mjs
import { embedText } from "../lib/embeddings.js";
// import { GoogleGenAI } from "@google/genai";
// const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// text de ko vector wapis le lo
// async function embed(text) {
//   const result = await ai.models.embedContent({
//     model: "gemini-embedding-001",
//     contents: text,
//     config: { outputDimensionality: 768 },
//   });
//   return result.embeddings[0].values;
// }

// ab simlarty aur unrelated check krne ke liye cosine
function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// 3 sentences: dhyan do, pehle aur doosre mein "loop" word common nahi hai
const question = await embedText("How do I run the same code again and again?");
const lessonText = await embedText(
  "A loop repeats a block of code many times.",
);
const unrelated = await embedText("The capital of France is Paris.");

// Vector kaisa dikhta hai
console.log("vector length:", question.length);
console.log("first 5 numbers:", question.slice(0, 5));

// Asli test: kaunsa paas hai
console.log("question vs loop lesson:", cosineSimilarity(question, lessonText));
console.log("question vs paris line :", cosineSimilarity(question, unrelated));
