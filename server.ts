import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is not defined. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API for Quiz Generation
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { category, subject, topic, difficulty, questionCount, quizType, excludeQuestions } = req.body;

    if (!category || !subject) {
      return res.status(400).json({ error: "Missing required fields: category, subject" });
    }

    const client = getAIClient();
    const count = Math.min(Math.max(parseInt(questionCount) || 5, 3), 50); // limit 3-50
    const excludePrompt = excludeQuestions && Array.isArray(excludeQuestions) && excludeQuestions.length > 0
      ? `\nAvoid repeating or using very similar questions to these: ${JSON.stringify(excludeQuestions.slice(-15))}`
      : "";

    let specializedInstruction = "";
    if (quizType === "coding") {
      specializedInstruction = "Ensure these are practical, code-heavy multiple choice questions. The 'question' or 'options' should contain snippets of codes in Markdown formatting if applicable.";
    } else if (quizType === "scenario") {
      specializedInstruction = "Ensure these are real-world, situational or behavioral scenario-based questions requiring critical analysis to find the correct decision.";
    } else if (quizType === "numerical") {
      specializedInstruction = "Ensure these are numerical, calculation-based, or quantitative aptitude questions. Make sure to provide a step-by-step mathematical breakdown in the 'explanation' field.";
    } else if (quizType === "interview") {
      specializedInstruction = "These are high-quality technical or behavioral interview-style questions, with realistic developer interview situations or standard conceptual engineering queries.";
    }

    const systemPrompt = `You are an elite academic curriculum designer and senior technical interview evaluator.
Your task is to generate exactly ${count} completely new, extremely high-quality multiple choice questions.
Category: ${category}
Subject: ${subject}
Topic: ${topic || "General"}
Difficulty Level: ${difficulty || "Medium"}

Instructions:
1. Ensure questions are highly accurate, and range from easy fundamentals to deep conceptual queries matching the difficulty: ${difficulty || "Medium"}.
2. Provide exactly 4 realistic, distinct options. No obvious fillers. Randomize which option is correct.
3. The 'correctAnswer' must match EXACTLY one of the options in the array (case, spacing, punctuation, literal string representation).
4. Provide a clear, detailed explanation of why the correct option is correct and why other options are incorrect.
5. Do not include any duplicate questions.
${specializedInstruction}${excludePrompt}

Return the output as a valid JSON array conforming to the specified response schema.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemPrompt,
      config: {
        systemInstruction: "You only output valid JSON conforming exactly to the response schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING, description: "The quiz question text." },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 4 options."
              },
              correctAnswer: { type: Type.STRING, description: "The correct answer, must match exactly one of the strings in 'options'." },
              explanation: { type: Type.STRING, description: "A detailed description explaining why the correct answer is correct." },
              difficulty: { type: Type.STRING },
              topic: { type: Type.STRING },
              category: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswer", "explanation", "difficulty", "topic", "category"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Received empty response from Gemini API.");
    }

    const parsedQuestions = JSON.parse(text.trim());
    res.json({ questions: parsedQuestions });

  } catch (err: any) {
    console.error("Quiz generation failed:", err);
    res.status(500).json({
      error: err.message || "An unexpected error occurred during quiz generation."
    });
  }
});

// REST API to Recommend Next Topic after Quiz
app.post("/api/recommend-topics", async (req, res) => {
  try {
    const { category, subject, topic, score, totalQuestions, weakAreas } = req.body;
    const client = getAIClient();

    const prompt = `Based on the user's score of ${score}/${totalQuestions} on a quiz about ${category} -> ${subject} -> ${topic}.
Their identified weak aspects: ${JSON.stringify(weakAreas || [])}.
Generate 3 highly tailored next topics for study, each with a brief reason explaining why it's recommended and a recommended prep strategy.
Return a JSON array of objects, each containing 'topic', 'reason', and 'strategy'.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              reason: { type: Type.STRING },
              strategy: { type: Type.STRING }
            },
            required: ["topic", "reason", "strategy"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI for recommendations");
    res.json({ recommendations: JSON.parse(text.trim()) });
  } catch (err: any) {
    console.error("Topic recommendations failed:", err);
    res.status(500).json({ error: err.message });
  }
});

// Setup Vite development server or production build static folder
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
