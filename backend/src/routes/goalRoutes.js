import express from 'express';
import prisma from '../services/prisma.js';

const router = express.Router();

// Middleware to mock auth for now (in production, use JWT middleware)
const mockAuth = (req, res, next) => {
    // For local testing without full auth headers wired in App.tsx yet
    req.userId = req.headers['user-id'] || 'test-user-id';
    next();
};

router.use(mockAuth);

router.get('/', async (req, res) => {
    try {
        const goals = await prisma.goal.findMany({
            where: { userId: req.userId }
        });
        res.json(goals);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { title, deadline, difficulty, requiredHours, type } = req.body;

        // Ensure user exists for mock auth
        let user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) {
            user = await prisma.user.create({
                data: { id: req.userId, email: 'test@test.com', password: 'abc' }
            });
        }

        const goal = await prisma.goal.create({
            data: {
                title,
                deadline,
                difficulty,
                requiredHours: parseInt(requiredHours) || 10,
                type: type || 'Short Term',
                userId: req.userId
            }
        });
        res.json(goal);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
