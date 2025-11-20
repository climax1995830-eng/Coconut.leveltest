import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Question, AnswerHistory, AssessmentResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

// Schema for generating a single question
const questionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    type: { 
      type: Type.STRING, 
      enum: ["text", "listening", "image"],
      description: "Type of question. Use 'image' for vocab checks (esp. Level 0-2), 'listening' for comprehension, 'text' for grammar/reading." 
    },
    mediaContent: { 
      type: Type.STRING, 
      description: "For 'image' type: provide a single large Emoji (e.g., 🍎). For 'listening' type: the text the student needs to hear." 
    },
    text: { type: Type.STRING, description: "The question text (e.g., 'What is this?', 'Listen and choose the correct answer')." },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "4 multiple choice options.",
    },
    correctOptionIndex: { type: Type.INTEGER, description: "Index (0-3) of the correct answer." },
    difficultyLevel: { type: Type.INTEGER, description: "The difficulty level (0-10). 0 is absolute beginner." },
    skillFocus: { type: Type.STRING, description: "Skill tested (Grammar, Vocabulary, Reading, Listening)." },
  },
  required: ["type", "text", "options", "correctOptionIndex", "difficultyLevel", "skillFocus"],
};

// Schema for the final report
const reportSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    assessedLevel: { type: Type.NUMBER, description: "Final assessed level from 0.0 to 10.0" },
    levelDescription: { type: Type.STRING, description: "Short level name (e.g., Pre-A1 Starters / 幼兒園入門). Bilingual English/Chinese." },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Strengths in English and Chinese." },
    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Weaknesses in English and Chinese." },
    studyAdvice: { type: Type.STRING, description: "Advice in English and Chinese." },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          series: { type: Type.STRING, description: "Specific Series Name (e.g. Reading Explorer, Oxford Discover)" },
          level: { type: Type.STRING, description: "Specific Book Level (e.g., Foundations, Level 1, Starters)" },
          description: { type: Type.STRING, description: "Why this book (English/Chinese)." }
        }
      }
    },
    metrics: {
      type: Type.OBJECT,
      properties: {
        grammar: { type: Type.INTEGER },
        vocabulary: { type: Type.INTEGER },
        comprehension: { type: Type.INTEGER },
        listening: { type: Type.INTEGER },
      }
    }
  },
  required: ["assessedLevel", "levelDescription", "strengths", "weaknesses", "studyAdvice", "recommendations", "metrics"],
};

export const generateQuestion = async (
  history: AnswerHistory[],
  studentName: string
): Promise<Question> => {
  // Calculate dynamic difficulty
  let estimatedLevel = 0; // Default start at Level 0 (Kindergarten)
  
  if (history.length > 0) {
    const lastQ = history[history.length - 1];
    if (lastQ.isCorrect) {
      estimatedLevel = Math.min(10, lastQ.question.difficultyLevel + 1);
    } else {
      estimatedLevel = Math.max(0, lastQ.question.difficultyLevel - 1);
    }
    // Stabilization logic
    const recentHistory = history.slice(-3);
    const recentCorrect = recentHistory.filter(h => h.isCorrect).length;
    if (recentHistory.length === 3 && recentCorrect === 3) estimatedLevel = Math.min(10, estimatedLevel + 1);
  }

  const prompt = `
    You are an expert ESL teacher for "Coconut English". 
    Target Student: ${studentName}
    Current Level: ${estimatedLevel} (0=Kindergarten/Absolute Beginner, 10=Proficient Adult).
    
    Generate a question for Level ${estimatedLevel}.
    IMPORTANT: Keep questions encouraging and slightly easier/simpler than standard CEFR requirements to build confidence. 
    Avoid complex vocabulary unless testing for High Levels (8-10).

    Mix question types:
    1. 'image': Use a relevant Emoji in 'mediaContent' (e.g., 🐶 for Dog) and ask "What animal is this?". Perfect for Level 0-2.
    2. 'listening': The user hears a sentence. 'mediaContent' contains the spoken text. 'text' instructions: "Listen and choose...".
    3. 'text': Standard grammar/reading.

    Ensure Level 0 questions are very simple (basic nouns, colors, greetings).
    Do not repeat previous questions.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: questionSchema,
        temperature: 0.7, 
      }
    });

    const qData = JSON.parse(response.text);
    return {
      id: crypto.randomUUID(),
      ...qData
    };
  } catch (error) {
    console.error("Error generating question:", error);
    return {
      id: 'fallback',
      type: 'text',
      text: "Choose the correct sentence.",
      options: ["I is happy.", "I am happy.", "I be happy.", "I happy."],
      correctOptionIndex: 1,
      difficultyLevel: 1,
      skillFocus: "Grammar"
    };
  }
};

export const generateAssessmentReport = async (
  history: AnswerHistory[],
  studentName: string
): Promise<AssessmentResult> => {
  const historySummary = history.map((h, i) => 
    `Q${i+1} [Level ${h.question.difficultyLevel}] Type:${h.question.type} Skill:${h.question.skillFocus} Result:${h.isCorrect ? "PASS" : "FAIL"}`
  ).join("\n");

  const prompt = `
    Role: Head Teacher at Coconut English.
    Student: ${studentName}
    History:
    ${historySummary}
    
    Task: Analyze English level (0-10).
    0 = Pre-A1 (Kindergarten).
    
    Provide bilingual (English + Chinese) feedback.
    Include 'listening' score in metrics.
    
    IMPORTANT - Book Recommendations MUST be specific:
    1. Cambridge: Suggest specific series like "Super Minds", "Power Up", "Storyfun", or "Cambridge English Qualifications" AND specific level (e.g. "Starters", "Movers", "Level 1").
    2. Reading Explorer: Suggest the exact level (e.g. "Foundations", "Level 1", "Level 2", etc.).
    3. Oxford: Suggest series like "Oxford Discover" or "Let's Go".
    4. Wonders: Suggest Grade level (e.g. "Grade K", "Grade 1").

    Ensure the 'series' field contains the Book Name (e.g. "Reading Explorer") and 'level' contains the specific level (e.g. "Foundations").
  `;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: reportSchema,
      temperature: 0.5,
    }
  });

  return JSON.parse(response.text) as AssessmentResult;
};