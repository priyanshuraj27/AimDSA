
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    // For listing models, we don't need a specific model instance usually, 
    // but the SDK structure might require us to use the model manager if available
    // or just try to generate with a dummy model to see the error details if list isn't exposed easily.
    // The node sdk doesn't always expose listModels directly in the main class in older versions, 
    // but let's try the standard way if newer sdk.
    // Actually, looking at docs, it's usually via a ModelService or similar? 
    // Whatever, let's try a direct fetch if sdk fails or just try gemini-2.0-flash-exp etc.
    
    // Better yet, let's just try to fallback to a known working one `gemini-1.5-flash` 
    // but user got 404. maybe it is `models/gemini-1.5-flash`?
    
    // Let's rely on the rate-limit one 'gemini-2.0-flash' since we know it exists.
    // But verify if `gemini-1.5-flash` is actually available.
    
    console.log("Checking gemini-2.0-flash (known to exist, maybe rate limited)...");
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent("Hello");
    console.log("gemini-2.0-flash success:", result.response.text());

  } catch (error) {
    console.error("Error:", error.message);
  }
}

listModels();
