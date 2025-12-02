import { GoogleGenerativeAI } from "@google/generative-ai";
import redisClient, { connectRedis } from "../utils/redisClient.js";

// TTL for cached descriptions in seconds (e.g., 1 day)
const DESCRIPTION_TTL = Number(process.env.DESCRIPTION_TTL_SECONDS) || 86400;

// Initialize Gemini AI once for the controller

export async function generateDescription(req, res) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  try {
    const { title, category } = req.body;

    // Validation
    if (!title || !category) {
      return res.status(400).json({ error: "Title and category are required" });
    }

    const cacheKey = `ai:desc:${title.toLowerCase().trim()}::${category
      .toLowerCase()
      .trim()}`;

    try {
      // Connect to Redis if not already
      await connectRedis();
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        return res.json({ description: cached, source: "cache" });
      }
    } catch (redisErr) {
      // Log but continue — Redis should be optional
      console.warn(
        "Redis error (continuing without cache):",
        redisErr.message || redisErr
      );
    }

    // Get the generative model
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Create prompt for AI
    const prompt = `Write a concise, professional description (2-3 sentences) for a website called "${title}" in the ${category} category. The description should be informative and engaging, highlighting what the site offers.`;

    // Generate description
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const description = response.text().trim();

    // Save to Redis (best-effort)
    try {
      await connectRedis();
      await redisClient.setEx(cacheKey, DESCRIPTION_TTL, description);
    } catch (redisErr) {
      console.warn(
        "Failed to cache AI description:",
        redisErr.message || redisErr
      );
    }

    res.json({ description, source: "ai" });
  } catch (error) {
    console.error("AI generation error:", error);

    if (error && error.message && error.message.includes("API key")) {
      return res
        .status(500)
        .json({ error: "Invalid or missing Gemini API key" });
    }

    res.status(500).json({ error: "Error generating description with AI" });
  }
}
