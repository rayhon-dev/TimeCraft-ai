const API_URL = 'http://localhost:3001';
const USER_ID = 'test-user-id'; // Using mock user ID for local tests

export const getGoals = async () => {
    const res = await fetch(`${API_URL}/goals`, { headers: { 'user-id': USER_ID } });
    if (!res.ok) throw new Error('Failed to fetch goals');
    return res.json();
};

export const addGoal = async (data: any) => {
    const res = await fetch(`${API_URL}/goals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'user-id': USER_ID },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add goal');
    return res.json();
};

export const getSkills = async () => {
    const res = await fetch(`${API_URL}/skills`, { headers: { 'user-id': USER_ID } });
    if (!res.ok) throw new Error('Failed to fetch skills');
    return res.json();
};

export const addSkill = async (data: any) => {
    const res = await fetch(`${API_URL}/skills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'user-id': USER_ID },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add skill');
    return res.json();
};
