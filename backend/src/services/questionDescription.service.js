
import Groq from "groq-sdk";
import { Question } from "../models/question.models.js";
import { pickQuestion } from "./questionPicker.service.js";
import { ApiError } from "../utils/ApiError.js";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

/**
 * Service to fetch or generate a question description.
 */
export const fetchQuestionDescription = async ({ questionId, difficulty, targetCompany }) => {
    try {
        console.log(`[DescriptionService] Fetching for: questionId=${questionId}, difficulty=${difficulty}, company=${targetCompany}`);
        let question;

        if (questionId) {
            question = await Question.findOne({ questionId }).select("-companies -createdAt -updatedAt -__v");
            if (!question) {
                console.error(`[DescriptionService] Question not found for ID: ${questionId}`);
                throw new ApiError(404, "Question not found");
            }
            console.log(`[DescriptionService] Found question by ID: ${question.title}`);
        } else {
            // Pick a random question based on filters
            console.log(`[DescriptionService] Picking random question...`);
            const picked = await pickQuestion({ difficulty, targetCompany });
            question = await Question.findById(picked._id).select("-companies -createdAt -updatedAt -__v");
            console.log(`[DescriptionService] Picked question: ${question.title}`);
        }

        // Check if description exists (legacy check, now we check for problemStatement too or just description)
        if (question.description && question.description.length > 50 && question.problemStatement) {
            console.log(`[DescriptionService] Found existing description for: ${question.title}`);
            return {
                question,
                source: 'database'
            };
        }

        console.log(`[DescriptionService] Generating description via AI (Groq) for: ${question.title}`);

        // Generate with Groq
        const generatedData = await generateDescriptionWithAI(question.title);
        
        if (!generatedData) {
             console.log(`[DescriptionService] AI Generation failed. Returning temporary fallback without saving.`);
             return {
                question,
                source: 'ai_failed_temporary',
                data: {
                    description: `### ${question.title}\n\n*Description not available temporarily (AI Service Busy).*`,
                    testCases: []
                }
             };
        }

        console.log(`[DescriptionService] AI Generation complete. Saving to DB.`);

        // Update DB
        // Legacy support: construct a full markdown description if needed, or just save fields.
        // We'll save the fields + a combined description for backward compatibility if needed, 
        // OR just save the new fields. The model has both.
        
        question.description = generatedData.problemStatement + "\n\n" + generatedData.constraints; // Fallback/Summary
        question.problemStatement = generatedData.problemStatement;
        // question.inputFormat = generatedData.inputFormat; // Removed per user request
        // question.outputFormat = generatedData.outputFormat; // Removed per user request
        
        // Ensure defaultCode is an object
        question.defaultCode = generatedData.defaultCode || {
             python: "# Write your code here",
             cpp: "// Write your code here",
             java: "// Write your code here"
        };
        
        question.constraints = generatedData.constraints;
        question.examples = generatedData.examples;
        question.testCases = generatedData.testCases;
        
        await question.save();

        return {
            question,
            source: 'ai_generated'
        };

    } catch (error) {
        throw new ApiError(500, error.message || "Failed to fetch question description");
    }
};

const generateDescriptionWithAI = async (questionTitle) => {
    try {
        const prompt = `
        You are a Technical Interviewer.
        Create a coding problem description for the problem titled: "${questionTitle}".
        
        Output format must be valid JSON ONLY with this structure:
        {
            "problemStatement": "Detailed problem description in Markdown.",
            "constraints": "List of constraints in Markdown.",
            "defaultCode": {
                "python": "class Solution:\\n    def solve(self, ...): \\n        pass",
                "cpp": "class Solution {\\npublic:\\n    void solve(...) {\\n        \\n    }\\n};",
                "java": "class Solution {\\n    public void solve(...) {\\n        \\n    }\\n}"
            },
            "examples": [
                {
                    "inputText": "Input for example 1",
                    "outputText": "Output for example 1",
                    "explanation": "Explanation for example 1"
                }
            ],
            "testCases": [
                 { "input": "input string representation for driver code", "expectedOutput": "output string representation" },
                 { "input": "input string representation", "expectedOutput": "output string representation" }
            ]
        }
        Generate at least 2 examples and 2 distinct testCases. 
        For defaultCode, provide the starting class and function signature for Python, C++, and Java.
        Do not include any markdown code blocks (like \`\`\`json) in the response, just the raw JSON string.
        `;

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "user",
                    content: prompt,
                },
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.5,
            response_format: { type: "json_object" }, 
        });

        const content = chatCompletion.choices[0]?.message?.content || "";
        
        // Clean up potential markdown formatting just in case
        const jsonStr = content.replace(/```json/g, '').replace(/```/g, '').trim();
        
        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Groq Generation Error:", error);
        return null;
    }
};
