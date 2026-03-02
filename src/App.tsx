/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    LayoutDashboard,
    MessageSquare,
    Mic,
    Plus,
    Settings,
    TrendingUp,
    User,
    Zap,
    Moon,
    Sun,
    Target,
    BookOpen,
    ArrowRight,
    Sparkles,
    MoreHorizontal,
    X,
    Send,
    Volume2,
    BrainCircuit,
    BarChart3,
    Award,
    Flame
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { cn } from './lib/utils';
import { AppState, UserType, Goal, Skill, Availability, DayPlan, Task } from './types';
import { generatePlan, chatWithAI } from './services/geminiService';
import { getGoals, addGoal, getSkills, addSkill } from './services/dataService';

// --- Components ---

const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'glow', size?: 'sm' | 'md' | 'lg' }>(
    ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
        const variants = {
            primary: 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm',
            secondary: 'bg-white text-slate-900 hover:bg-slate-50 border border-slate-200',
            outline: 'bg-transparent border border-slate-200 text-slate-600 hover:bg-slate-50',
            ghost: 'bg-transparent text-slate-600 hover:bg-slate-100',
            glow: 'premium-gradient text-white shadow-lg shadow-indigo-500/20 hover:opacity-90',
        };
        const sizes = {
            sm: 'px-3 py-1.5 text-sm',
            md: 'px-5 py-2.5',
            lg: 'px-8 py-4 text-lg font-semibold',
        };
        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center rounded-xl transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none',
                    variants[variant],
                    sizes[size],
                    className
                )}
                {...props}
            />
        );
    }
);

const Card = ({ children, className, hover = false }: { children: React.ReactNode, className?: string, hover?: boolean }) => (
    <div className={cn(
        'glass-card rounded-2xl p-5 soft-shadow transition-all',
        hover && 'hover:translate-y-[-2px] hover:shadow-md cursor-pointer',
        className
    )}>
        {children}
    </div>
);

// --- Main App ---

export default function App() {
    const [state, setState] = useState<AppState>({
        onboardingStep: 0,
        setupStep: 0,
        userType: null,
        availability: {
            wakeUp: '07:00',
            sleep: '23:00',
            fixedCommitments: [],
        },
        goals: [],
        skills: [],
        isGenerating: false,
        plan: null,
        currentScreen: 'onboarding',
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const fetchedGoals = await getGoals();
                const fetchedSkills = await getSkills();
                setState(prev => ({ ...prev, goals: fetchedGoals, skills: fetchedSkills }));
            } catch (err) {
                console.error("Failed to load initial data", err);
            }
        };
        loadData();
    }, []);

    const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
    const [isListening, setIsListening] = useState(false);
    const [activeTab, setActiveTab] = useState<'home' | 'plan' | 'chat' | 'analytics' | 'profile'>('home');

    // --- Handlers ---

    const handleNextOnboarding = () => {
        if (state.onboardingStep < 3) {
            setState(prev => ({ ...prev, onboardingStep: prev.onboardingStep + 1 }));
        } else {
            setState(prev => ({ ...prev, currentScreen: 'setup' }));
        }
    };

    const handleGeneratePlan = async () => {
        setState(prev => ({ ...prev, isGenerating: true }));
        try {
            const plan = await generatePlan(
                state.userType || 'Custom',
                state.availability,
                state.goals,
                state.skills
            );
            setState(prev => ({ ...prev, plan, isGenerating: false, currentScreen: 'home' }));
            setActiveTab('home');
        } catch (error) {
            console.error("Failed to generate plan:", error);
            alert("Failed to connect to the AI engine or generate plan. Please ensure the backend is running and GEMINI_API_KEY is active.");
            setState(prev => ({ ...prev, isGenerating: false }));
        }
    };

    // --- Screens ---

    const OnboardingScreen = () => {
        const steps = [
            {
                title: "Stop Overthinking Your Schedule",
                subtext: "Let AI build your time intelligently.",
                visual: (
                    <div className="relative h-64 w-full flex items-center justify-center">
                        <motion.div
                            animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute top-0 left-10 p-4 glass-card rounded-xl shadow-lg"
                        >
                            <CheckCircle2 className="text-emerald-500 w-6 h-6" />
                        </motion.div>
                        <motion.div
                            animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
                            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                            className="absolute bottom-0 right-10 p-4 glass-card rounded-xl shadow-lg"
                        >
                            <Clock className="text-indigo-500 w-6 h-6" />
                        </motion.div>
                        <div className="p-8 premium-gradient rounded-full shadow-2xl shadow-indigo-500/40">
                            <Zap className="text-white w-16 h-16" />
                        </div>
                    </div>
                )
            },
            {
                title: "Add Your Deadlines & Goals",
                subtext: "Short term. Long term. Everything.",
                visual: (
                    <div className="space-y-4 w-full max-w-xs mx-auto">
                        {[1, 2, 3].map(i => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.2 }}
                                className="p-4 glass-card rounded-xl flex items-center gap-4"
                            >
                                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                                    <Target size={20} />
                                </div>
                                <div className="h-2 w-32 bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div
                                        animate={{ width: ["0%", "70%"] }}
                                        transition={{ duration: 2, delay: 1 }}
                                        className="h-full premium-gradient"
                                    />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )
            },
            {
                title: "Get a Full Monthly Plan in 10 Minutes",
                subtext: "Optimized. Balanced. Realistic.",
                visual: (
                    <div className="grid grid-cols-4 gap-2 w-full max-w-xs mx-auto">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: i * 0.05 }}
                                className={cn(
                                    "aspect-square rounded-lg",
                                    i % 3 === 0 ? "premium-gradient" : "bg-slate-100"
                                )}
                            />
                        ))}
                    </div>
                )
            },
            {
                title: "Who are you?",
                subtext: "We'll tailor the AI to your lifestyle.",
                visual: (
                    <div className="grid grid-cols-2 gap-3 w-full">
                        {(['Student', 'Developer', 'Freelancer', 'Professional'] as UserType[]).map((type) => (
                            <button
                                key={type}
                                onClick={() => setState(prev => ({ ...prev, userType: type }))}
                                className={cn(
                                    "p-4 rounded-2xl border-2 transition-all text-left",
                                    state.userType === type
                                        ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                                        : "border-slate-100 bg-white text-slate-600 hover:border-slate-200"
                                )}
                            >
                                <div className="font-semibold">{type}</div>
                            </button>
                        ))}
                    </div>
                )
            }
        ];

        const currentStep = steps[state.onboardingStep];

        return (
            <div className="min-h-screen flex flex-col p-8 bg-white">
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-12">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={state.onboardingStep}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="w-full space-y-8"
                        >
                            <div className="h-64 flex items-center justify-center">
                                {currentStep.visual}
                            </div>
                            <div className="space-y-4">
                                <h1 className="text-4xl font-display font-bold tracking-tight text-slate-900">
                                    {currentStep.title}
                                </h1>
                                <p className="text-lg text-slate-500 max-w-xs mx-auto">
                                    {currentStep.subtext}
                                </p>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex gap-2">
                        {steps.map((_, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "h-1.5 rounded-full transition-all",
                                    i === state.onboardingStep ? "w-8 bg-indigo-600" : "w-2 bg-slate-200"
                                )}
                            />
                        ))}
                    </div>
                </div>

                <div className="pt-8">
                    <Button
                        variant="glow"
                        size="lg"
                        className="w-full"
                        onClick={handleNextOnboarding}
                        disabled={state.onboardingStep === 3 && !state.userType}
                    >
                        {state.onboardingStep === 3 ? "Get Started" : "Continue"}
                        <ChevronRight className="ml-2 w-5 h-5" />
                    </Button>
                </div>
            </div>
        );
    };

    const SetupScreen = () => {
        const steps = [
            {
                title: "Daily Availability",
                content: (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-500">Wake Up</label>
                                <input
                                    type="time"
                                    value={state.availability.wakeUp}
                                    onChange={e => setState(prev => ({ ...prev, availability: { ...prev.availability, wakeUp: e.target.value } }))}
                                    className="w-full p-4 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-500">Sleep</label>
                                <input
                                    type="time"
                                    value={state.availability.sleep}
                                    onChange={e => setState(prev => ({ ...prev, availability: { ...prev.availability, sleep: e.target.value } }))}
                                    className="w-full p-4 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-500">Fixed Commitments</label>
                            <div className="flex gap-2">
                                <input
                                    id="commitment-input"
                                    placeholder="e.g. Morning Standup"
                                    className="flex-1 p-4 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500"
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                            const val = (e.target as HTMLInputElement).value;
                                            if (val) {
                                                setState(prev => ({ ...prev, availability: { ...prev.availability, fixedCommitments: [...prev.availability.fixedCommitments, val] } }));
                                                (e.target as HTMLInputElement).value = '';
                                            }
                                        }
                                    }}
                                />
                                <Button variant="secondary" onClick={() => {
                                    const input = document.getElementById('commitment-input') as HTMLInputElement;
                                    if (input.value) {
                                        setState(prev => ({ ...prev, availability: { ...prev.availability, fixedCommitments: [...prev.availability.fixedCommitments, input.value] } }));
                                        input.value = '';
                                    }
                                }}>
                                    <Plus size={20} />
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-2">
                                {state.availability.fixedCommitments.map((c, i) => (
                                    <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-sm flex items-center gap-2">
                                        {c}
                                        <X size={14} className="cursor-pointer" onClick={() => setState(prev => ({ ...prev, availability: { ...prev.availability, fixedCommitments: prev.availability.fixedCommitments.filter((_, idx) => idx !== i) } }))} />
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                )
            },
            {
                title: "Add Your Goals",
                content: (
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <div className="p-4 rounded-2xl bg-slate-50 space-y-4">
                                <input id="goal-title" placeholder="What's your goal?" className="w-full bg-transparent border-none focus:ring-0 text-lg font-semibold" />
                                <div className="flex gap-2">
                                    <select id="goal-difficulty" className="bg-white rounded-lg px-3 py-1 text-sm border-none shadow-sm">
                                        <option>Easy</option>
                                        <option>Medium</option>
                                        <option>Hard</option>
                                    </select>
                                    <input id="goal-hours" type="number" placeholder="Hours" className="w-20 bg-white rounded-lg px-3 py-1 text-sm border-none shadow-sm" />
                                    <input id="goal-deadline" type="date" className="bg-white rounded-lg px-3 py-1 text-sm border-none shadow-sm" />
                                </div>
                                <Button className="w-full" size="sm" onClick={() => {
                                    const title = (document.getElementById('goal-title') as HTMLInputElement).value;
                                    const difficulty = (document.getElementById('goal-difficulty') as HTMLSelectElement).value as any;
                                    const hours = parseInt((document.getElementById('goal-hours') as HTMLInputElement).value);
                                    const deadline = (document.getElementById('goal-deadline') as HTMLInputElement).value;
                                    if (title && deadline) {
                                        addGoal({
                                            title,
                                            difficulty,
                                            requiredHours: hours || 10,
                                            deadline,
                                            type: 'Short Term'
                                        }).then(savedGoal => {
                                            setState(prev => ({ ...prev, goals: [...prev.goals, savedGoal] }));
                                        }).catch(err => console.error("Failed to add goal", err));

                                        (document.getElementById('goal-title') as HTMLInputElement).value = '';
                                    }
                                }}>Add Goal</Button>
                            </div>
                            <div className="space-y-2">
                                {state.goals.map(g => (
                                    <div key={g.id} className="p-4 glass-card rounded-xl flex justify-between items-center">
                                        <div>
                                            <div className="font-semibold">{g.title}</div>
                                            <div className="text-xs text-slate-400">{g.deadline} • {g.difficulty}</div>
                                        </div>
                                        <X size={18} className="text-slate-300 cursor-pointer" onClick={() => setState(prev => ({ ...prev, goals: prev.goals.filter(goal => goal.id !== g.id) }))} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )
            },
            {
                title: "Skills to Master",
                content: (
                    <div className="space-y-6">
                        <div className="p-4 rounded-2xl bg-slate-50 space-y-4">
                            <input id="skill-title" placeholder="e.g. Learn Django" className="w-full bg-transparent border-none focus:ring-0 text-lg font-semibold" />
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-slate-500">Duration:</span>
                                <input id="skill-months" type="number" defaultValue={3} className="w-16 bg-white rounded-lg px-3 py-1 text-sm border-none shadow-sm" />
                                <span className="text-sm text-slate-500">months</span>
                            </div>
                            <Button className="w-full" size="sm" onClick={() => {
                                const title = (document.getElementById('skill-title') as HTMLInputElement).value;
                                const months = parseInt((document.getElementById('skill-months') as HTMLInputElement).value);
                                if (title) {
                                    addSkill({
                                        title,
                                        durationMonths: months || 3
                                    }).then(savedSkill => {
                                        setState(prev => ({ ...prev, skills: [...prev.skills, savedSkill] }));
                                    }).catch(err => console.error("Failed to add skill", err));

                                    (document.getElementById('skill-title') as HTMLInputElement).value = '';
                                }
                            }}>Add Skill</Button>
                        </div>
                        <div className="space-y-2">
                            {state.skills.map(s => (
                                <div key={s.id} className="p-4 glass-card rounded-xl flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <BookOpen size={18} className="text-indigo-500" />
                                        <div className="font-semibold">{s.title}</div>
                                    </div>
                                    <div className="text-xs font-medium text-slate-400">{s.durationMonths}mo</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            }
        ];

        if (state.isGenerating) {
            return (
                <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-white text-center space-y-8">
                    <div className="relative">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                            className="w-24 h-24 rounded-full border-4 border-slate-100 border-t-indigo-600"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Sparkles className="text-indigo-600 w-8 h-8" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-display font-bold">Crafting Your Plan</h2>
                        <p className="text-slate-500">Analyzing priorities & optimizing time allocation...</p>
                    </div>
                    <div className="w-full max-w-xs space-y-2">
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                                animate={{ width: ["0%", "100%"] }}
                                transition={{ duration: 5 }}
                                className="h-full premium-gradient"
                            />
                        </div>
                        <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold text-slate-400">
                            <span>Initializing</span>
                            <span>Optimizing</span>
                            <span>Finalizing</span>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="min-h-screen flex flex-col p-8 bg-white">
                <div className="flex items-center justify-between mb-8">
                    <button onClick={() => setState(prev => ({ ...prev, setupStep: Math.max(0, prev.setupStep - 1) }))}>
                        <X className="text-slate-400" />
                    </button>
                    <div className="flex gap-1">
                        {steps.map((_, i) => (
                            <div key={i} className={cn("h-1 w-8 rounded-full", i <= state.setupStep ? "bg-indigo-600" : "bg-slate-100")} />
                        ))}
                    </div>
                    <div className="w-6" />
                </div>

                <div className="flex-1 space-y-8">
                    <h1 className="text-3xl font-display font-bold">{steps[state.setupStep].title}</h1>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={state.setupStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            {steps[state.setupStep].content}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="pt-8">
                    {state.setupStep < steps.length - 1 ? (
                        <Button variant="primary" size="lg" className="w-full" onClick={() => setState(prev => ({ ...prev, setupStep: prev.setupStep + 1 }))}>
                            Next Step
                            <ChevronRight className="ml-2 w-5 h-5" />
                        </Button>
                    ) : (
                        <Button variant="glow" size="lg" className="w-full" onClick={handleGeneratePlan}>
                            ✨ Generate My Smart Plan
                        </Button>
                    )}
                </div>
            </div>
        );
    };

    const HomeScreen = () => {
        const today = state.plan?.[0];
        if (!today) return null;

        return (
            <div className="space-y-8 pb-24">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-display font-bold">Hello, {state.userType}</h1>
                        <p className="text-slate-500">Today is {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                        <User className="text-slate-600" />
                    </div>
                </div>

                {/* Progress Card */}
                <Card className="premium-gradient text-white border-none">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <div className="text-sm opacity-80 uppercase tracking-widest font-bold">Daily Progress</div>
                            <div className="text-4xl font-display font-bold">68%</div>
                            <div className="text-xs opacity-80">You are 12% ahead of yesterday!</div>
                        </div>
                        <div className="relative w-20 h-20">
                            <svg className="w-full h-full" viewBox="0 0 36 36">
                                <path
                                    className="stroke-white/20"
                                    strokeWidth="3"
                                    fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <path
                                    className="stroke-white"
                                    strokeWidth="3"
                                    strokeDasharray="68, 100"
                                    strokeLinecap="round"
                                    fill="none"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Zap size={20} />
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Encouragement */}
                <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-4 items-start">
                    <div className="p-2 bg-white rounded-xl shadow-sm">
                        <Sparkles className="text-indigo-600" size={20} />
                    </div>
                    <div className="space-y-1">
                        <div className="text-sm font-semibold text-indigo-900">AI Insight</div>
                        <p className="text-sm text-indigo-700/80 leading-relaxed">
                            "{today.motivation}"
                        </p>
                    </div>
                </div>

                {/* Tasks */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-display font-bold">Today's Timeline</h2>
                        <Button variant="ghost" size="sm" className="text-indigo-600">View All</Button>
                    </div>
                    <div className="space-y-3">
                        {today.tasks.map((task, i) => (
                            <motion.div
                                key={task.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <Card className="p-4 flex items-center gap-4 group" hover>
                                    <div className={cn(
                                        "w-12 h-12 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold",
                                        task.priority === 'High' ? "bg-rose-50 text-rose-600" :
                                            task.priority === 'Medium' ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
                                    )}>
                                        <Clock size={16} className="mb-0.5" />
                                        {task.startTime}
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-semibold text-slate-800">{task.title}</div>
                                        <div className="text-xs text-slate-400 flex items-center gap-2">
                                            <span className="px-1.5 py-0.5 bg-slate-100 rounded uppercase tracking-tighter font-bold">{task.category}</span>
                                            <span>•</span>
                                            <span className="flex items-center gap-1">
                                                <Zap size={10} /> {task.energyLevel} Energy
                                            </span>
                                        </div>
                                    </div>
                                    <button className="w-6 h-6 rounded-full border-2 border-slate-200 flex items-center justify-center group-hover:border-indigo-500 transition-colors">
                                        <div className="w-3 h-3 rounded-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </button>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Consistency Banner */}
                <div className="p-6 rounded-3xl bg-slate-900 text-white relative overflow-hidden">
                    <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-2">
                            <Flame className="text-orange-500" size={20} />
                            <span className="text-sm font-bold uppercase tracking-widest">7 Day Streak</span>
                        </div>
                        <h3 className="text-xl font-display font-bold">You are 68% consistent this week.</h3>
                        <Button variant="secondary" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">Analyze Habits</Button>
                    </div>
                    <div className="absolute top-[-20%] right-[-10%] w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl" />
                </div>
            </div>
        );
    };

    const PlanScreen = () => {
        const [view, setView] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

        return (
            <div className="space-y-8 pb-24">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-display font-bold">Your Master Plan</h1>
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        {(['daily', 'weekly', 'monthly'] as const).map(v => (
                            <button
                                key={v}
                                onClick={() => setView(v)}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all capitalize",
                                    view === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
                                )}
                            >
                                {v}
                            </button>
                        ))}
                    </div>
                </div>

                {view === 'weekly' && (
                    <div className="space-y-6">
                        {state.plan?.map((day, i) => (
                            <div key={day.date} className="space-y-3">
                                <div className="flex items-center justify-between px-1">
                                    <h3 className="font-display font-bold text-slate-800">
                                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                    </h3>
                                    <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">{day.focusSuggestion}</span>
                                </div>
                                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                                    {day.tasks.map(task => (
                                        <div key={task.id} className="min-w-[160px] p-4 glass-card rounded-2xl space-y-3">
                                            <div className="flex justify-between items-start">
                                                <div className={cn(
                                                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                                                    task.priority === 'High' ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-600"
                                                )}>{task.priority}</div>
                                                <Clock size={14} className="text-slate-300" />
                                            </div>
                                            <div className="font-semibold text-sm line-clamp-2 h-10">{task.title}</div>
                                            <div className="text-[10px] text-slate-400 font-bold">{task.startTime} - {task.endTime}</div>
                                        </div>
                                    ))}
                                    <div className="min-w-[100px] flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-300">
                                        <Plus size={24} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {view === 'monthly' && (
                    <div className="space-y-6">
                        <Card className="p-4">
                            <div className="grid grid-cols-7 gap-1 text-center mb-4">
                                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                                    <div key={d} className="text-[10px] font-bold text-slate-400">{d}</div>
                                ))}
                            </div>
                            <div className="grid grid-cols-7 gap-1">
                                {Array.from({ length: 31 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className={cn(
                                            "aspect-square rounded-lg flex items-center justify-center text-xs font-medium",
                                            i + 1 === new Date().getDate() ? "premium-gradient text-white" :
                                                (i + 1) % 4 === 0 ? "bg-indigo-50 text-indigo-600" : "bg-slate-50 text-slate-400"
                                        )}
                                    >
                                        {i + 1}
                                    </div>
                                ))}
                            </div>
                        </Card>
                        <div className="space-y-4">
                            <h3 className="font-display font-bold">Monthly Milestones</h3>
                            {state.goals.map(g => (
                                <div key={g.id} className="p-4 glass-card rounded-2xl flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                        <Target size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-semibold text-sm">{g.title}</div>
                                        <div className="text-xs text-slate-400">Deadline: {g.deadline}</div>
                                    </div>
                                    <div className="text-xs font-bold text-indigo-600">45% Done</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex gap-3">
                    <Button variant="outline" className="flex-1">Edit Plan</Button>
                    <Button variant="primary" className="flex-1">Recalculate</Button>
                </div>
            </div>
        );
    };

    const ChatScreen = () => {
        const [input, setInput] = useState('');
        const [isTyping, setIsTyping] = useState(false);
        const scrollRef = useRef<HTMLDivElement>(null);

        useEffect(() => {
            if (scrollRef.current) {
                scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }
        }, [chatMessages, isTyping]);

        const handleSend = async () => {
            if (!input.trim()) return;
            const userMsg = input;
            setInput('');
            setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
            setIsTyping(true);

            const context = `User is a ${state.userType}. They have ${state.goals.length} goals and ${state.skills.length} skills. Today's focus: ${state.plan?.[0]?.focusSuggestion}`;
            const response = await chatWithAI(userMsg, context);

            setIsTyping(false);
            setChatMessages(prev => [...prev, { role: 'ai', text: response }]);
        };

        return (
            <div className="h-[calc(100vh-180px)] flex flex-col">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-display font-bold">AI Assistant</h1>
                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-widest">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Online
                    </div>
                </div>

                <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar space-y-6 pb-4">
                    {chatMessages.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-6 px-8">
                            <div className="w-20 h-20 rounded-3xl premium-gradient flex items-center justify-center shadow-xl shadow-indigo-500/20">
                                <BrainCircuit className="text-white w-10 h-10" />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-xl font-display font-bold">How can I help you today?</h2>
                                <p className="text-sm text-slate-500">I can adjust your schedule, add deadlines, or help you focus.</p>
                            </div>
                            <div className="grid grid-cols-1 gap-2 w-full">
                                {["I feel overwhelmed.", "Add new deadline.", "Adjust my week.", "How much should I study today?"].map(q => (
                                    <button
                                        key={q}
                                        onClick={() => setInput(q)}
                                        className="p-3 text-sm text-slate-600 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors text-left border border-slate-100"
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {chatMessages.map((msg, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "flex",
                                msg.role === 'user' ? "justify-end" : "justify-start"
                            )}
                        >
                            <div className={cn(
                                "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                                msg.role === 'user'
                                    ? "bg-indigo-600 text-white rounded-tr-none"
                                    : "bg-slate-100 text-slate-800 rounded-tl-none"
                            )}>
                                {msg.text}
                            </div>
                        </motion.div>
                    ))}
                    {isTyping && (
                        <div className="flex justify-start">
                            <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none flex gap-1">
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="pt-4">
                    <div className="relative">
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend()}
                            placeholder="Ask anything..."
                            className="w-full p-4 pr-24 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <div className="absolute right-2 top-2 flex gap-1">
                            <button
                                onClick={() => setIsListening(true)}
                                className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                            >
                                <Mic size={20} />
                            </button>
                            <button
                                onClick={handleSend}
                                className="p-2 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-500/20"
                            >
                                <Send size={20} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Voice Mode Overlay */}
                <AnimatePresence>
                    {isListening && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-50 premium-gradient flex flex-col items-center justify-center p-8 text-white"
                        >
                            <button onClick={() => setIsListening(false)} className="absolute top-8 right-8 p-2 bg-white/10 rounded-full">
                                <X size={24} />
                            </button>
                            <div className="flex-1 flex flex-col items-center justify-center space-y-12">
                                <div className="text-center space-y-4">
                                    <h2 className="text-3xl font-display font-bold">Listening...</h2>
                                    <p className="text-white/60">Tell me what's on your mind</p>
                                </div>

                                <div className="flex items-center gap-1 h-32">
                                    {Array.from({ length: 12 }).map((_, i) => (
                                        <motion.div
                                            key={i}
                                            animate={{ height: [20, Math.random() * 100 + 20, 20] }}
                                            transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                                            className="w-1.5 bg-white rounded-full"
                                        />
                                    ))}
                                </div>

                                <div className="p-6 bg-white/10 rounded-3xl backdrop-blur-md border border-white/10 w-full max-w-xs text-center">
                                    <p className="text-lg italic opacity-80">"I'm feeling a bit overwhelmed with my Django project..."</p>
                                </div>
                            </div>
                            <div className="pb-12">
                                <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-2xl shadow-indigo-900/40">
                                    <Volume2 className="text-indigo-600 w-8 h-8" />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    const AnalyticsScreen = () => {
        const data = [
            { name: 'Mon', score: 65 },
            { name: 'Tue', score: 72 },
            { name: 'Wed', score: 85 },
            { name: 'Thu', score: 78 },
            { name: 'Fri', score: 90 },
            { name: 'Sat', score: 60 },
            { name: 'Sun', score: 55 },
        ];

        const pieData = [
            { name: 'Focus', value: 45, color: '#6366f1' },
            { name: 'Learning', value: 30, color: '#10b981' },
            { name: 'Admin', value: 15, color: '#f59e0b' },
            { name: 'Rest', value: 10, color: '#94a3b8' },
        ];

        return (
            <div className="space-y-8 pb-24">
                <h1 className="text-2xl font-display font-bold">Analytics</h1>

                <div className="grid grid-cols-2 gap-4">
                    <Card className="p-4 space-y-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Productivity</div>
                        <div className="text-2xl font-display font-bold">84.2</div>
                        <div className="text-[10px] text-emerald-500 font-bold">+4.5% this week</div>
                    </Card>
                    <Card className="p-4 space-y-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Focus Hours</div>
                        <div className="text-2xl font-display font-bold">32.5h</div>
                        <div className="text-[10px] text-indigo-500 font-bold">Top 5% of users</div>
                    </Card>
                </div>

                <Card className="p-6 h-64">
                    <h3 className="text-sm font-bold text-slate-800 mb-6">Consistency Graph</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                            <defs>
                                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-6">
                        <h3 className="text-sm font-bold text-slate-800 mb-4">Time Allocation</h3>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-4">
                            {pieData.map(item => (
                                <div key={item.name} className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="text-[10px] font-bold text-slate-500 uppercase">{item.name}</span>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="p-6 space-y-4">
                        <h3 className="text-sm font-bold text-slate-800">AI Insights</h3>
                        <div className="space-y-3">
                            {[
                                { icon: <Zap className="text-amber-500" />, text: "Your peak focus is between 9 AM and 11 AM." },
                                { icon: <TrendingUp className="text-indigo-500" />, text: "Consistency in 'Learning' tasks is up 20%." },
                                { icon: <Award className="text-emerald-500" />, text: "You've completed 12 high-priority tasks this week." }
                            ].map((insight, i) => (
                                <div key={i} className="flex gap-3 items-start p-3 bg-slate-50 rounded-xl">
                                    <div className="mt-0.5">{insight.icon}</div>
                                    <p className="text-xs text-slate-600 leading-relaxed">{insight.text}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        );
    };

    const ProfileScreen = () => {
        return (
            <div className="space-y-8 pb-24">
                <div className="flex flex-col items-center space-y-4">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-3xl premium-gradient flex items-center justify-center shadow-xl shadow-indigo-500/20">
                            <User className="text-white w-12 h-12" />
                        </div>
                        <button className="absolute bottom-[-8px] right-[-8px] p-2 bg-white rounded-xl shadow-md border border-slate-100">
                            <Settings size={16} className="text-slate-600" />
                        </button>
                    </div>
                    <div className="text-center">
                        <h2 className="text-2xl font-display font-bold">Alex Johnson</h2>
                        <p className="text-slate-500 text-sm">{state.userType} • Pro Member</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">Settings</h3>
                    <Card className="p-0 overflow-hidden">
                        {[
                            { icon: <Clock size={18} />, label: "Edit Availability", value: "07:00 - 23:00" },
                            { icon: <Target size={18} />, label: "Manage Goals", value: `${state.goals.length} active` },
                            { icon: <Zap size={18} />, label: "AI Optimization", value: "High Precision" },
                            { icon: <Moon size={18} />, label: "Dark Mode", value: "System" },
                        ].map((item, i) => (
                            <button key={i} className="w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-none">
                                <div className="flex items-center gap-3 text-slate-700">
                                    <div className="p-2 bg-slate-100 rounded-lg text-slate-500">{item.icon}</div>
                                    <span className="font-medium">{item.label}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-400 text-sm">
                                    {item.value}
                                    <ChevronRight size={16} />
                                </div>
                            </button>
                        ))}
                    </Card>
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest px-1">Subscription</h3>
                    <Card className="premium-gradient text-white border-none p-6 relative overflow-hidden">
                        <div className="relative z-10 space-y-4">
                            <div className="flex items-center gap-2">
                                <Award className="text-amber-400" size={20} />
                                <span className="text-sm font-bold uppercase tracking-widest">TimeCraft Pro</span>
                            </div>
                            <p className="text-sm opacity-90 leading-relaxed">Unlock advanced AI forecasting, voice mode, and unlimited goal tracking.</p>
                            <Button variant="secondary" className="bg-white text-indigo-600 border-none w-full">Manage Subscription</Button>
                        </div>
                        <Sparkles className="absolute top-4 right-4 text-white/20 w-24 h-24" />
                    </Card>
                </div>

                <Button variant="ghost" className="w-full text-rose-500 hover:bg-rose-50">Log Out</Button>
            </div>
        );
    };

    // --- Render ---

    if (state.currentScreen === 'onboarding') return <OnboardingScreen />;
    if (state.currentScreen === 'setup') return <SetupScreen />;

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <div className="max-w-md mx-auto min-h-screen bg-white shadow-2xl relative flex flex-col">
                {/* Main Content Area */}
                <div className="flex-1 p-6 overflow-y-auto no-scrollbar">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {activeTab === 'home' && <HomeScreen />}
                            {activeTab === 'plan' && <PlanScreen />}
                            {activeTab === 'chat' && <ChatScreen />}
                            {activeTab === 'analytics' && <AnalyticsScreen />}
                            {activeTab === 'profile' && <ProfileScreen />}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Bottom Navigation */}
                <div className="h-20 bg-white/80 backdrop-blur-xl border-t border-slate-100 flex items-center justify-around px-4 fixed bottom-0 w-full max-w-md z-40">
                    {[
                        { id: 'home', icon: <LayoutDashboard size={22} />, label: 'Home' },
                        { id: 'plan', icon: <Calendar size={22} />, label: 'Plan' },
                        { id: 'chat', icon: <MessageSquare size={22} />, label: 'Chat' },
                        { id: 'analytics', icon: <TrendingUp size={22} />, label: 'Stats' },
                        { id: 'profile', icon: <User size={22} />, label: 'Profile' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={cn(
                                "flex flex-col items-center gap-1 transition-all",
                                activeTab === tab.id ? "text-indigo-600 scale-110" : "text-slate-400 hover:text-slate-600"
                            )}
                        >
                            {tab.icon}
                            <span className="text-[10px] font-bold uppercase tracking-tighter">{tab.label}</span>
                        </button>
                    ))}

                    {/* Floating Action Button */}
                    <button className="absolute top-[-28px] left-1/2 -translate-x-1/2 w-14 h-14 rounded-2xl premium-gradient text-white shadow-xl shadow-indigo-500/40 flex items-center justify-center active:scale-90 transition-transform">
                        <Plus size={28} />
                    </button>
                </div>
            </div>
        </div>
    );
}
