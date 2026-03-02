export const generatePlan = async (userType: string, availability: any, goals: any[], skills: any[]) => {
    const response = await fetch('http://localhost:3001/ai/generate-plan', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userType, availability, goals, skills }),
    });

    if (!response.ok) {
        throw new Error('Failed to generate plan');
    }

    return response.json();
};

export const chatWithAI = async (message: string, context: string) => {
    const response = await fetch('http://localhost:3001/ai/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, context }),
    });

    if (!response.ok) {
        throw new Error('Failed to chat');
    }

    const data = await response.json();
    return data.response;
};
