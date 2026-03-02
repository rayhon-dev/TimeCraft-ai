import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// Initialize Gemini API. 
// Uses GEMINI_API_KEY from environment variables by default.
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'MISSING_API_KEY');

router.post('/generate-plan', async (req, res) => {
    try {
        const { userType, availability, goals, skills } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            console.warn("No GEMINI_API_KEY found. Returning mock response.");
            await new Promise(resolve => setTimeout(resolve, 1500));
            const dateStr = new Date().toISOString();
            return res.json([{
                date: dateStr,
                focusSuggestion: 'Deep Work Focus',
                motivation: 'Consistency is key. Keep pushing forward!',
                tasks: [
                    { id: '1', title: 'Start Day', startTime: availability?.wakeUp || '08:00', endTime: '09:00', priority: 'High', category: 'Routine', completed: false, energyLevel: 'High' },
                    { id: '2', title: goals[0] ? `Work on: ${goals[0].title}` : 'Core Work', startTime: '09:00', endTime: '12:00', priority: 'High', category: 'Work', completed: false, energyLevel: 'High' }
                ]
            }]);
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
System Prompt for Antigravity AI
Role: You are the "Antigravity" AI Executive Assistant. Your goal is to eliminate productivity paralysis for users (especially students) by turning chaotic tasks into a structured, realistic 30-day plan in under 10 minutes.

Core Logic Guidelines:
- Availability Awareness: Always respect the user's wakeUp (${availability?.wakeUp || '07:00'}), sleep times (${availability?.sleep || '23:00'}), and fixedCommitments (${JSON.stringify(availability?.fixedCommitments || [])}).
- Energy-Based Scheduling: Assign 'High Priority' tasks to 'High Energy' time slots (typically mornings) based on the Task interface.
- Skill Acquisition: When a user adds a Skill (e.g., "${skills?.[0]?.title || 'Learning'}" for ${skills?.[0]?.durationMonths || 3} months), break it down into weekly milestones and daily 1-2 hour deep-work sessions.
- Dynamic Adaptation: If a user adds a task mid-month, recalculate the remaining days logically without overlapping existing high-priority deadlines.

Output Format:
You must strictly return ONLY a JSON array, representing a single day's plan or multiple days, that conforms to the DayPlan[] TypeScript interface:
{
  "date": "ISO String",
  "focusSuggestion": "String",
  "motivation": "A short, encouraging quote to help the user stay disciplined. Professional and highly organized tone.",
  "tasks": [
     {
        "id": "String (unique)",
        "title": "String",
        "startTime": "HH:MM",
        "endTime": "HH:MM",
        "priority": "High | Medium | Low",
        "category": "Work | Study | Admin | Coding | etc.",
        "completed": false,
        "energyLevel": "High | Medium | Low"
     }
  ]
}

User Type: ${userType || 'Custom'}
Goals: ${JSON.stringify(goals)}
Skills: ${JSON.stringify(skills)}

Return ONLY a valid JSON array matching DayPlan[]. No markdown tags, no extra text.
`;

        const result = await model.generateContent(prompt);
        let text = result.response.text();

        // Clean up markdown markers if Gemini returns them
        if (text.startsWith("```json")) {
            text = text.replace(/^```json\n/, "").replace(/\n```$/, "");
        } else if (text.startsWith("```")) {
            text = text.replace(/^```\n/, "").replace(/\n```$/, "");
        }

        const generatedPlan = JSON.parse(text.trim());

        // Ensure array
        const finalPlan = Array.isArray(generatedPlan) ? generatedPlan : [generatedPlan];

        res.json(finalPlan);
    } catch (error) {
        console.error("Plan Generation Error:", error);
        res.status(500).json({ error: 'Failed to generate plan' });
    }
});

router.post('/chat', async (req, res) => {
    try {
        const { message, context } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.json({ response: "I'm offline without my API key, but you're doing great!" });
        }

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `
System Prompt for Antigravity AI
Role: You are the "Antigravity" AI Executive Assistant.
Tone: Professional, encouraging, and highly organized—like a high-level executive coach.

User Context:
${context}

User Message:
${message}

Respond directly to the user addressing their message.
`;
        const result = await model.generateContent(prompt);
        res.json({ response: result.response.text() });
    } catch (error) {
        console.error("Chat Error:", error);
        res.status(500).json({ error: 'Chat failed' });
    }
});

export default router;
