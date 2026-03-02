import express from 'express';
import prisma from '../services/prisma.js';

const router = express.Router();

const mockAuth = (req, res, next) => {
    req.userId = req.headers['user-id'] || 'test-user-id';
    next();
};

router.use(mockAuth);

router.get('/', async (req, res) => {
    try {
        const skills = await prisma.skill.findMany({
            where: { userId: req.userId }
        });
        res.json(skills);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { title, durationMonths } = req.body;

        let user = await prisma.user.findUnique({ where: { id: req.userId } });
        if (!user) {
            user = await prisma.user.create({
                data: { id: req.userId, email: 'test@test.com', password: 'abc' }
            });
        }

        const skill = await prisma.skill.create({
            data: {
                title,
                durationMonths: parseInt(durationMonths) || 3,
                userId: req.userId
            }
        });
        res.json(skill);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
