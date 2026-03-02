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
        // Find plans for user to get their tasks
        const plans = await prisma.plan.findMany({
            where: { userId: req.userId },
            include: { tasks: true }
        });

        const tasks = plans.flatMap(p => p.tasks);
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { title, startTime, endTime, priority, category, energyLevel, planId } = req.body;

        // Ensure plan exists
        let targetPlanId = planId;
        if (!targetPlanId) {
            let plan = await prisma.plan.findFirst({ where: { userId: req.userId } });
            if (!plan) {
                plan = await prisma.plan.create({
                    data: {
                        userId: req.userId,
                        date: new Date().toISOString().split('T')[0],
                        focusSuggestion: 'General Focus',
                        motivation: 'Let\'s get started!'
                    }
                });
            }
            targetPlanId = plan.id;
        }

        const task = await prisma.task.create({
            data: {
                title,
                startTime: startTime || '09:00',
                endTime: endTime || '10:00',
                priority: priority || 'Medium',
                category: category || 'Work',
                energyLevel: energyLevel || 'Medium',
                planId: targetPlanId
            }
        });

        res.json(task);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error' });
    }
});

export default router;
