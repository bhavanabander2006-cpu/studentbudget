
import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget } from "../types";

export const getFinancialAdvice = async (transactions: Transaction[], budgets: Budget[]): Promise<string> => {
  // Always use a named parameter and direct process.env.API_KEY access
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const recentTransactions = transactions.slice(-20).map(t => 
    `${t.date}: ${t.description} (${t.category}) - ₹${t.amount} ${t.type}`
  ).join('\n');
  
  const budgetLimits = budgets.map(b => `${b.category}: ₹${b.limit}`).join(', ');

  const prompt = `
    As a student-focused financial advisor, analyze my recent spending and budgets.
    
    My Budgets: ${budgetLimits || 'No specific budgets set yet.'}
    Recent Activity:
    ${recentTransactions}

    Provide 3-4 bullet points of actionable advice tailored for a college student. 
    Keep it encouraging, concise, and focused on saving money (e.g., mention student discounts or cheaper alternatives).
    Limit total response to 150 words.
  `;

  try {
    // Correct usage: call generateContent directly with model name and prompt
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    // Correct usage: .text property access (not a method call)
    return response.text || "I'm having trouble analyzing your data right now. Keep tracking and try again!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error connecting to AI advisor. Please check your connection.";
  }
};
