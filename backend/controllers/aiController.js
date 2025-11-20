import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini AI once for the controller

export async function generateDescription(req, res) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  console.log(process.env.GEMINI_API_KEY);
  try {
    const { title, category } = req.body;

    // Validation
    if (!title || !category) {
      return res.status(400).json({ error: "Title and category are required" });
    }

    // Get the generative model
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Create prompt for AI
    const prompt = `Write a concise, professional description (2-3 sentences) for a website called "${title}" in the ${category} category. The description should be informative and engaging, highlighting what the site offers.`;

    // Generate description
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const description = response.text();

    res.json({ description: description.trim() });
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
