/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { 
  FlaskConical, 
  Fingerprint, 
  BookOpen, 
  Search, 
  ChevronLeft, 
  CheckCircle2, 
  XCircle, 
  Lightbulb, 
  RefreshCw, 
  RotateCw,
  Microscope, 
  Pipette, 
  Layers, 
  MessageSquare, 
  Send, 
  User,
  Pencil,
  Eraser,
  Droplet,
  Trash2,
  Scissors,
  ClipboardList,
  Plus,
  Zap,
  Eye,
  EyeOff,
  Sparkles,
  Trophy,
  GripVertical
} from 'lucide-react';
import { POWDERS, FINGERPRINT_PATTERNS, MINUTIAE_TYPES, FIBER_TYPES, BLOOD_TYPES, CRIMES, SUSPECT_NAMES } from './constants';
import { PowderType, FingerprintPattern, MinutiaeType, FiberType, BloodType, Suspect, Scenario } from './types';

// --- Helper Components ---

const FingerprintIcon = ({ pattern, className = "w-full h-full" }: { pattern: FingerprintPattern, className?: string }) => {
  const isLoop = pattern.includes('Loop');
  const isArch = pattern.includes('Arch');
  const isWhorl = pattern.includes('Whorl');

  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      {isLoop && (
        <>
          <path d="M20 80 C 20 20, 80 20, 80 80" strokeOpacity="0.3" />
          <path d="M30 80 C 30 30, 70 30, 70 80" strokeOpacity="0.5" />
          <path d="M40 80 C 40 40, 60 40, 60 80" />
          <path d="M50 80 V 60" />
          <path d="M10 80 C 10 10, 90 10, 90 80" strokeOpacity="0.2" />
        </>
      )}
      {isWhorl && (
        <>
          <circle cx="50" cy="50" r="10" />
          <circle cx="50" cy="50" r="20" strokeOpacity="0.6" />
          <circle cx="50" cy="50" r="30" strokeOpacity="0.4" />
          <circle cx="50" cy="50" r="40" strokeOpacity="0.2" />
          <path d="M50 10 V 5" strokeOpacity="0.2" />
          <path d="M50 90 V 95" strokeOpacity="0.2" />
        </>
      )}
      {isArch && (
        <>
          <path d="M10 80 Q 50 10, 90 80" />
          <path d="M10 70 Q 50 0, 90 70" strokeOpacity="0.6" />
          <path d="M10 60 Q 50 -10, 90 60" strokeOpacity="0.4" />
          <path d="M10 90 Q 50 20, 90 90" strokeOpacity="0.8" />
        </>
      )}
    </svg>
  );
};

const ChromatographyStrip = ({ rf, className = "w-4 h-12" }: { rf: number, className?: string }) => (
  <div className={`bg-white rounded-sm relative overflow-hidden border border-slate-300 ${className}`}>
    {/* Baseline */}
    <div className="absolute bottom-[10%] left-0 right-0 border-t border-slate-400 border-dotted"></div>
    {/* Solvent Front */}
    <div className="absolute top-[10%] left-0 right-0 border-t border-slate-400 border-dotted"></div>
    {/* Ink Spot */}
    <div 
      className="absolute w-2 h-2 bg-purple-600 rounded-full blur-[1px] left-1/2 -translate-x-1/2"
      style={{ bottom: `${10 + (rf * 80)}%` }}
    ></div>
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false }: any) => {
  const variants: any = {
    primary: 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_4px_0_rgb(5,150,105)] active:translate-y-1 active:shadow-none',
    secondary: 'bg-blue-500 hover:bg-blue-400 text-white shadow-[0_4px_0_rgb(37,99,235)] active:translate-y-1 active:shadow-none',
    outline: 'border-2 border-slate-600 hover:border-emerald-500 text-slate-300 hover:text-emerald-400 active:translate-y-0.5',
    danger: 'bg-red-500 hover:bg-red-400 text-white shadow-[0_4px_0_rgb(220,38,38)] active:translate-y-1 active:shadow-none',
    purple: 'bg-purple-500 hover:bg-purple-400 text-white shadow-[0_4px_0_rgb(147,51,234)] active:translate-y-1 active:shadow-none',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-3 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = '', title, subtitle, icon: Icon, onClick, ...props }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    onClick={onClick}
    className={`bg-lab-card border-2 border-lab-border rounded-[2rem] overflow-hidden shadow-2xl ${className} ${props.drag ? 'cursor-grab active:cursor-grabbing' : ''}`}
    {...props}
  >
    {title && (
      <div className="px-6 py-4 border-b-2 border-lab-border bg-slate-800/50 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {Icon && <Icon className="w-5 h-5 text-emerald-400" />}
          <div>
            <h3 className="font-black text-lab-header uppercase tracking-tighter text-lg leading-none">{title}</h3>
            {subtitle && <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">{subtitle}</p>}
          </div>
        </div>
        {props.drag && <GripVertical className="w-4 h-4 text-slate-500" />}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </motion.div>
);


// --- Main App Component ---

export default function App() {
  const [view, setView] = useState<'home' | 'practice' | 'learn'>('home');
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen lab-grid flex flex-col">
      {/* Header */}
      <header className="border-b border-lab-border bg-lab-bg/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setView('home')}
          >
            <div className="p-2 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
              <Microscope className="w-6 h-6 text-emerald-500" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-lab-header font-mono uppercase">
              Forensic <span className="text-emerald-500">Academy</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm font-mono bg-slate-800/50 px-3 py-1 rounded-full border border-lab-border">
              <span className="text-slate-400 uppercase tracking-widest text-[10px]">Solved:</span>
              <span className="text-emerald-400 font-bold">{score}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full flex flex-col items-center justify-center gap-12 py-12"
            >
              <div className="text-center space-y-6 max-w-3xl">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30 text-xs font-black uppercase tracking-widest mb-4"
                >
                  <Sparkles className="w-4 h-4" />
                  New: UV Scanner Mode Active!
                </motion.div>
                <h2 className="text-5xl md:text-8xl font-black text-lab-header tracking-tighter uppercase leading-[0.85]">
                  Forensic <br />
                  <span className="text-emerald-500">Academy</span>
                </h2>
                <p className="text-slate-400 text-xl font-medium max-w-xl mx-auto">
                  Become a top-secret detective! Solve mysteries, analyze clues, and catch the bad guys using real science.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
                <Card 
                  className="group cursor-pointer hover:border-emerald-500 transition-all hover:scale-[1.02]"
                  onClick={() => setView('practice')}
                >
                  <div className="space-y-6">
                    <div className="p-6 bg-emerald-500 rounded-[2rem] w-fit shadow-xl shadow-emerald-500/20 group-hover:rotate-12 transition-transform">
                      <Search className="w-12 h-12 text-white" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-lab-header mb-2 uppercase tracking-tight">Solve a Case</h3>
                      <p className="text-slate-400 text-lg">Enter a crime scene, find hidden clues with UV light, and catch the suspect!</p>
                    </div>
                    <Button variant="primary" className="w-full" onClick={() => setView('practice')}>Start Mission</Button>
                  </div>
                </Card>

                <Card 
                  className="group cursor-pointer hover:border-blue-500 transition-all hover:scale-[1.02]"
                  onClick={() => setView('learn')}
                >
                  <div className="space-y-6">
                    <div className="p-6 bg-blue-500 rounded-[2rem] w-fit shadow-xl shadow-blue-500/20 group-hover:-rotate-12 transition-transform">
                      <BookOpen className="w-12 h-12 text-white" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-lab-header mb-2 uppercase tracking-tight">Training Lab</h3>
                      <p className="text-slate-400 text-lg">Learn the secrets of forensic science and play with cool lab tools.</p>
                    </div>
                    <Button variant="secondary" className="w-full" onClick={() => setView('learn')}>Enter Lab</Button>
                  </div>
                </Card>
              </div>

              {score > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-4 p-4 bg-purple-500/10 border-2 border-purple-500/30 rounded-[2rem]"
                >
                  <div className="p-3 bg-purple-500 rounded-2xl shadow-lg">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-purple-400 uppercase tracking-widest">Detective Rank</p>
                    <p className="text-xl font-black text-white uppercase tracking-tight">
                      {score < 3 ? 'Rookie' : score < 7 ? 'Detective' : 'Master Investigator'}
                    </p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {view === 'practice' && (
            <motion.div key="practice" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <PracticeMode onBack={() => setView('home')} onSolve={() => setScore(s => s + 1)} />
            </motion.div>
          )}

          {view === 'learn' && (
            <motion.div key="learn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <LearnMode onBack={() => setView('home')} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-lab-border py-6 bg-lab-bg/50">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm font-mono uppercase tracking-widest">
          &copy; 2026 Forensic Academy Training Module // Authorized Personnel Only
        </div>
      </footer>
    </div>
  );
}

// --- Practice Mode Component ---

function PracticeMode({ onBack, onSolve }: { onBack: () => void, onSolve: () => void }) {
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [activeTab, setActiveTab] = useState<'briefing' | 'lab'>('briefing');
  const [activeLabSection, setActiveLabSection] = useState<'chemical' | 'fingerprint' | 'microscopy' | 'serology'>('chemical');
  const [answers, setAnswers] = useState({
    powder: '' as PowderType | '',
    fingerprint: '' as FingerprintPattern | '',
    minutiae: '' as MinutiaeType | '',
    fiber: '' as FiberType | '',
    bloodType: '' as BloodType | '',
    suspectId: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  
  // AI Q&A State
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'expert', text: string }[]>([]);
  const [isAsking, setIsAsking] = useState(false);
  const [labLogs, setLabLogs] = useState<LabLogEntry[]>([]);

  const addLabLog = (message: string, type: LabLogEntry['type'], details?: string) => {
    const newLog: LabLogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type,
      message,
      details
    };
    setLabLogs(prev => [...prev, newLog]);
  };

  const generateScenario = () => {
    const crime = CRIMES[Math.floor(Math.random() * CRIMES.length)];
    const powderKeys = Object.keys(POWDERS) as PowderType[];
    const correctPowder = powderKeys[Math.floor(Math.random() * powderKeys.length)];
    const correctFingerprint = FINGERPRINT_PATTERNS[Math.floor(Math.random() * FINGERPRINT_PATTERNS.length)];
    const correctMinutiae = MINUTIAE_TYPES[Math.floor(Math.random() * MINUTIAE_TYPES.length)];
    const correctRf = 0.3 + Math.random() * 0.5;
    const correctFiber = FIBER_TYPES[Math.floor(Math.random() * FIBER_TYPES.length)];
    const correctBlood = BLOOD_TYPES[Math.floor(Math.random() * BLOOD_TYPES.length)];

    const suspects: Suspect[] = [];
    const shuffledNames = [...SUSPECT_NAMES].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < 4; i++) {
      const name = shuffledNames[i];
      suspects.push({
        id: `suspect-${i}`,
        name: name,
        occupation: ['Student', 'Teacher', 'Visitor', 'Staff'][i],
        fingerprint: FINGERPRINT_PATTERNS[Math.floor(Math.random() * FINGERPRINT_PATTERNS.length)],
        minutiae: MINUTIAE_TYPES[Math.floor(Math.random() * MINUTIAE_TYPES.length)],
        inkRf: 0.3 + Math.random() * 0.5,
        fiber: FIBER_TYPES[Math.floor(Math.random() * FIBER_TYPES.length)],
        bloodType: BLOOD_TYPES[Math.floor(Math.random() * BLOOD_TYPES.length)],
        motive: "Unknown motive",
        imageUrl: `https://picsum.photos/seed/${name.replace(/\s+/g, '')}/400/400?grayscale`
      });
    }

    const correctSuspectIndex = Math.floor(Math.random() * 4);
    suspects[correctSuspectIndex].fingerprint = correctFingerprint;
    suspects[correctSuspectIndex].minutiae = correctMinutiae;
    suspects[correctSuspectIndex].inkRf = correctRf;
    suspects[correctSuspectIndex].fiber = correctFiber;
    suspects[correctSuspectIndex].bloodType = correctBlood;

    setScenario({
      id: Math.random().toString(36).substr(2, 9),
      title: crime.title,
      description: crime.description,
      imageUrl: crime.imageUrl,
      suspects,
      evidence: {
        powder: correctPowder,
        fingerprint: correctFingerprint,
        minutiae: correctMinutiae,
        inkRf: correctRf,
        fiber: correctFiber,
        bloodType: correctBlood
      },
      correctSuspectId: suspects[correctSuspectIndex].id
    });
    setAnswers({ 
      powder: '' as PowderType | '', 
      fingerprint: '' as FingerprintPattern | '', 
      minutiae: '' as MinutiaeType | '', 
      fiber: '' as FiberType | '', 
      bloodType: '' as BloodType | '', 
      suspectId: '' 
    });
    setSubmitted(false);
    setShowHint(false);
    setQuestion('');
    setChatHistory([]);
  };

  const askExpert = async () => {
    if (!question.trim() || !scenario) return;
    const currentQuestion = question;
    setQuestion('');
    setIsAsking(true);
    
    const newHistory = [...chatHistory, { role: 'user' as const, text: currentQuestion }];
    setChatHistory(newHistory);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const historyText = newHistory.map(m => `${m.role === 'user' ? 'Student' : 'Expert'}: ${m.text}`).join('\n');

      const prompt = `
        You are a senior forensic scientist at the Forensic Academy. 
        A student has just finished investigating a case and is asking questions.
        
        CASE CONTEXT:
        Title: ${scenario.title}
        Description: ${scenario.description}
        Evidence: 
        - Powder: ${scenario.evidence.powder}
        - Fingerprint: ${scenario.evidence.fingerprint}
        - Minutiae: ${scenario.evidence.minutiae}
        - Ink Rf: ${scenario.evidence.inkRf.toFixed(2)}
        - Fiber: ${scenario.evidence.fiber}
        - Blood Type: ${scenario.evidence.bloodType}
        Correct Suspect: ${scenario.suspects.find(s => s.id === scenario.correctSuspectId)?.name}
        
        CONVERSATION HISTORY:
        ${historyText}
        
        Provide a helpful, educational, and encouraging response in the persona of a forensic expert. 
        Explain the science behind the answer if applicable. Keep it concise (under 150 words).
        Respond ONLY with the Expert's message.
      `;
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      
      const expertText = response.text || "I'm sorry, I couldn't process that question. Try again.";
      setChatHistory(prev => [...prev, { role: 'expert', text: expertText }]);
    } catch (error) {
      console.error("AI Error:", error);
      setChatHistory(prev => [...prev, { role: 'expert', text: "The lab communication system is down. Please try again later." }]);
    } finally {
      setIsAsking(false);
    }
  };

  useEffect(() => {
    generateScenario();
  }, []);

  const handleSubmit = () => {
    if (!answers.powder || !answers.fingerprint || !answers.minutiae || !answers.fiber || !answers.bloodType || !answers.suspectId) return;
    setSubmitted(true);
    if (
      answers.powder === scenario?.evidence.powder &&
      answers.fingerprint === scenario?.evidence.fingerprint &&
      answers.minutiae === scenario?.evidence.minutiae &&
      answers.fiber === scenario?.evidence.fiber &&
      answers.bloodType === scenario?.evidence.bloodType &&
      answers.suspectId === scenario?.correctSuspectId
    ) {
      onSolve();
    }
  };

  if (!scenario) return null;

  const isCorrect = (field: keyof typeof answers) => {
    if (field === 'powder') return answers.powder === scenario.evidence.powder;
    if (field === 'fingerprint') return answers.fingerprint === scenario.evidence.fingerprint;
    if (field === 'minutiae') return answers.minutiae === scenario.evidence.minutiae;
    if (field === 'fiber') return answers.fiber === scenario.evidence.fiber;
    if (field === 'bloodType') return answers.bloodType === scenario.evidence.bloodType;
    if (field === 'suspectId') return answers.suspectId === scenario.correctSuspectId;
    return false;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={onBack}>
          <ChevronLeft className="w-4 h-4" /> Back to Lab
        </Button>
        <div className="flex bg-slate-800 p-1.5 rounded-[1.5rem] border-2 border-lab-border shadow-lg">
          <button 
            onClick={() => setActiveTab('briefing')}
            className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'briefing' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Case Briefing
          </button>
          <button 
            onClick={() => setActiveTab('lab')}
            className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'lab' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Virtual Lab
          </button>
        </div>
        <h2 className="text-2xl font-bold text-lab-header font-mono uppercase tracking-tight hidden md:block">Active Case File</h2>
      </div>

      {activeTab === 'briefing' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Case Briefing */}
        <div className="lg:col-span-2 space-y-6">
          <Card title={scenario.title} icon={Search}>
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-red-500 text-white text-[10px] font-black uppercase rounded-full tracking-widest shadow-lg">
                    Crime Scene Photo
                  </span>
                </div>
              </div>

              <div className="relative h-64 md:h-96 rounded-[2rem] overflow-hidden border-4 border-lab-border shadow-2xl group">
                <img 
                  src={scenario.imageUrl} 
                  alt="Crime Scene" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
              </div>
            </div>
            
            <p className="text-slate-300 leading-relaxed text-lg mt-6 font-medium">{scenario.description}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-xl border border-lab-border">
                  <div className="flex items-center gap-2 text-emerald-400 mb-2">
                    <FlaskConical className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Powder Evidence</span>
                  </div>
                  <p className="text-sm text-slate-400 italic">"Unknown white powder found at the scene. Use the <span className="text-emerald-400 font-bold">Virtual Lab</span> tab to analyze its properties and identify it."</p>
                </div>
              <div className="p-4 bg-slate-800/50 rounded-xl border border-lab-border flex gap-4">
                <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center p-2 shrink-0 border border-lab-border">
                  <Fingerprint className="text-blue-400 w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-blue-400 mb-1">
                    <Fingerprint className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Fingerprint Lift</span>
                  </div>
                  <p className="text-xs text-slate-400 italic">"A clear fingerprint was lifted from the scene. Analyze it in the <span className="text-emerald-400 font-bold">Fingerprint Analysis</span> lab."</p>
                </div>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-xl border border-lab-border flex gap-4">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center p-2 border border-lab-border">
                    <Pipette className="text-purple-400 w-6 h-6" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-purple-400 mb-1">
                    <Pipette className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Ink Analysis</span>
                  </div>
                  <p className="text-xs text-slate-400 italic">"Ink sample collected from the scene. Perform chromatography in the <span className="text-emerald-400 font-bold">Chemical Analysis</span> lab."</p>
                </div>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-xl border border-lab-border">
                <div className="flex items-center gap-2 text-orange-400 mb-2">
                  <Search className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Minutiae Detail</span>
                </div>
                <p className="text-sm text-slate-400 italic">"Analyze the fingerprint minutiae in the <span className="text-emerald-400 font-bold">Fingerprint Analysis</span> lab."</p>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-xl border border-lab-border">
                <div className="flex items-center gap-2 text-pink-400 mb-2">
                  <Scissors className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Fiber Evidence</span>
                </div>
                <p className="text-sm text-slate-400 italic">"A mysterious fiber was found. Identify it in the <span className="text-emerald-400 font-bold">Microscopy</span> lab."</p>
              </div>
              <div className="p-4 bg-slate-800/50 rounded-xl border border-lab-border">
                <div className="flex items-center gap-2 text-red-500 mb-2">
                  <Droplet className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Blood Evidence</span>
                </div>
                <p className="text-sm text-slate-400 italic">"A blood stain was found. Perform serology testing in the <span className="text-emerald-400 font-bold">Serology</span> lab."</p>
              </div>
            </div>
          </Card>

          <Card title="Suspect Profiles">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scenario.suspects.map(suspect => (
                <div key={suspect.id} className="p-4 bg-slate-800/30 rounded-xl border border-lab-border flex items-start gap-4">
                  <div className="w-16 h-16 bg-slate-700 rounded-xl overflow-hidden border border-lab-border shrink-0">
                    <img 
                      src={suspect.imageUrl} 
                      alt={suspect.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-lab-header">{suspect.name}</h4>
                    <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">{suspect.occupation}</p>
                    
                    <div className="grid grid-cols-2 gap-4 mt-3">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-center gap-1">
                          <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center p-2 border border-lab-border">
                            <FingerprintIcon pattern={suspect.fingerprint} className="text-slate-300" />
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[8px] text-slate-500 font-bold uppercase">Minutiae</span>
                          <span className="text-[10px] text-orange-400 font-bold">{suspect.minutiae}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col items-center gap-1">
                          <div className="p-1 bg-slate-900 rounded-lg border border-lab-border">
                            <ChromatographyStrip rf={suspect.inkRf} />
                          </div>
                          <span className="text-[9px] text-slate-500 font-bold uppercase">Ink Rf</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="text-[8px] leading-tight">
                            <div className="text-blue-400 font-bold">SOLV: 10.0cm</div>
                            <div className="text-purple-400 font-bold">SOLU: {(suspect.inkRf * 10).toFixed(1)}cm</div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center border border-lab-border">
                          <Scissors className="w-4 h-4 text-pink-400" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[8px] text-slate-500 font-bold uppercase">Fiber</span>
                          <span className="text-[10px] text-pink-400 font-bold">{suspect.fiber}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center border border-lab-border">
                          <Droplet className="w-4 h-4 text-red-500" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[8px] text-slate-500 font-bold uppercase">Blood</span>
                          <span className="text-[10px] text-red-500 font-bold">{suspect.bloodType}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Analysis Form */}
        <div className="space-y-6">
          <Card title="Analysis Report">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Identify Powder</label>
                <select 
                  value={answers.powder}
                  onChange={e => setAnswers(a => ({ ...a, powder: e.target.value }))}
                  disabled={submitted}
                  className={`w-full bg-slate-900 border rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${submitted ? (isCorrect('powder') ? 'border-emerald-500 text-emerald-400' : 'border-red-500 text-red-400') : 'border-lab-border'}`}
                >
                  <option value="">Select Powder...</option>
                  {Object.keys(POWDERS).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Fingerprint Pattern</label>
                <select 
                  value={answers.fingerprint}
                  onChange={e => setAnswers(a => ({ ...a, fingerprint: e.target.value as FingerprintPattern }))}
                  disabled={submitted}
                  className={`w-full bg-slate-900 border rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${submitted ? (isCorrect('fingerprint') ? 'border-emerald-500 text-emerald-400' : 'border-red-500 text-red-400') : 'border-lab-border'}`}
                >
                  <option value="">Select Pattern...</option>
                  {FINGERPRINT_PATTERNS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Fingerprint Minutiae</label>
                <select 
                  value={answers.minutiae}
                  onChange={e => setAnswers(a => ({ ...a, minutiae: e.target.value as MinutiaeType }))}
                  disabled={submitted}
                  className={`w-full bg-slate-900 border rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${submitted ? (isCorrect('minutiae') ? 'border-emerald-500 text-emerald-400' : 'border-red-500 text-red-400') : 'border-lab-border'}`}
                >
                  <option value="">Select Minutiae...</option>
                  {MINUTIAE_TYPES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Fiber Type</label>
                <select 
                  value={answers.fiber}
                  onChange={e => setAnswers(a => ({ ...a, fiber: e.target.value as FiberType }))}
                  disabled={submitted}
                  className={`w-full bg-slate-900 border rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${submitted ? (isCorrect('fiber') ? 'border-emerald-500 text-emerald-400' : 'border-red-500 text-red-400') : 'border-lab-border'}`}
                >
                  <option value="">Select Fiber...</option>
                  {FIBER_TYPES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Blood Type</label>
                <select 
                  value={answers.bloodType}
                  onChange={e => setAnswers(a => ({ ...a, bloodType: e.target.value as BloodType }))}
                  disabled={submitted}
                  className={`w-full bg-slate-900 border rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${submitted ? (isCorrect('bloodType') ? 'border-emerald-500 text-emerald-400' : 'border-red-500 text-red-400') : 'border-lab-border'}`}
                >
                  <option value="">Select Blood Type...</option>
                  {BLOOD_TYPES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Primary Suspect</label>
                <select 
                  value={answers.suspectId}
                  onChange={e => setAnswers(a => ({ ...a, suspectId: e.target.value }))}
                  disabled={submitted}
                  className={`w-full bg-slate-900 border rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${submitted ? (isCorrect('suspectId') ? 'border-emerald-500 text-emerald-400' : 'border-red-500 text-red-400') : 'border-lab-border'}`}
                >
                  <option value="">Select Suspect...</option>
                  {scenario.suspects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              {!submitted ? (
                <div className="pt-4 space-y-3">
                  <Button className="w-full" onClick={handleSubmit}>Submit Findings</Button>
                  <button 
                    onClick={() => setShowHint(!showHint)}
                    className="w-full text-xs text-slate-500 hover:text-emerald-400 transition-colors flex items-center justify-center gap-1"
                  >
                    <Lightbulb className="w-3 h-3" /> {showHint ? 'Hide Hint' : 'Need a Hint?'}
                  </button>
                  {showHint && (
                    <motion.p 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="text-xs text-emerald-400/70 italic bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/20"
                    >
                      Check the powder reactions carefully. Starch turns iodine black. Vinegar fizzes with baking soda or calcium carbonate. Match the suspect whose fingerprint pattern, minutiae, fiber, and blood type ALL match the evidence found at the scene.
                    </motion.p>
                  )}
                </div>
              ) : (
                <div className="pt-4 space-y-4">
                  <div className={`p-4 rounded-xl border flex items-center gap-3 ${isCorrect('suspectId') && isCorrect('powder') && isCorrect('fingerprint') && isCorrect('minutiae') && isCorrect('fiber') && isCorrect('bloodType') ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-red-500/10 border-red-500 text-red-400'}`}>
                    {isCorrect('suspectId') && isCorrect('powder') && isCorrect('fingerprint') && isCorrect('minutiae') && isCorrect('fiber') && isCorrect('bloodType') ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                    <div>
                      <p className="font-bold">{isCorrect('suspectId') && isCorrect('powder') && isCorrect('fingerprint') && isCorrect('minutiae') && isCorrect('fiber') && isCorrect('bloodType') ? 'Case Solved!' : 'Investigation Failed'}</p>
                      <p className="text-xs opacity-80">Check the debriefing below for details.</p>
                    </div>
                  </div>
                  <Button variant="secondary" className="w-full" onClick={generateScenario}>
                    <RefreshCw className="w-4 h-4" /> Try Another Scenario
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {submitted && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <Card title="Case Debriefing">
            <div className="space-y-4 text-slate-300">
              <div>
                <h5 className="font-bold text-lab-header mb-1">Evidence Analysis:</h5>
                <p className="text-sm">
                  The unknown powder was <span className="text-emerald-400 font-bold">{scenario.evidence.powder}</span>. 
                  {POWDERS[scenario.evidence.powder].iodine.includes('black') || POWDERS[scenario.evidence.powder].iodine.includes('purple') 
                    ? " The iodine test turned dark, confirming the presence of starch." 
                    : POWDERS[scenario.evidence.powder].vinegar.includes('Fizz') 
                    ? " The vinegar test produced bubbles, indicating a carbonate reaction." 
                    : " The physical properties and solubility matched this substance."}
                </p>
              </div>
              <div>
                <h5 className="font-bold text-lab-header mb-1">Suspect Identification:</h5>
                <p className="text-sm">
                  The correct suspect was <span className="text-emerald-400 font-bold">{scenario.suspects.find(s => s.id === scenario.correctSuspectId)?.name}</span>. 
                  Their fingerprint matched the <span className="text-blue-400 font-bold">{scenario.evidence.fingerprint}</span> pattern found at the scene, 
                  and their pen's ink chromatography (Rf {scenario.evidence.inkRf.toFixed(2)}) was an exact match for the evidence.
                </p>
              </div>
              <div>
                <h5 className="font-bold text-lab-header mb-1">Elimination:</h5>
                <p className="text-sm">
                  Other suspects were eliminated because their fingerprints or ink patterns did not match the physical evidence collected at the scene, even if they had potential motives.
                </p>
              </div>
            </div>
          </Card>

          <Card title="Post-Case Q&A: Ask the Forensic Expert">
            <div className="space-y-6">
              <p className="text-sm text-slate-400">Have questions about the evidence, the suspect, or the forensic techniques used in this case? Ask our lead scientist.</p>
              
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {chatHistory.map((msg, idx) => (
                  <motion.div 
                    key={`chat-msg-${idx}`}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg ${msg.role === 'user' ? 'bg-slate-700' : 'bg-emerald-500 shadow-emerald-500/20'}`}>
                      {msg.role === 'user' ? <MessageSquare className="w-4 h-4 text-slate-300" /> : <User className="w-5 h-5 text-white" />}
                    </div>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-slate-800 text-slate-200 rounded-tr-none' : 'bg-emerald-500/10 border border-emerald-500/20 text-slate-300 rounded-tl-none italic'}`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                {isAsking && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center shrink-0 animate-pulse">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl rounded-tl-none">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <textarea 
                    value={question}
                    onChange={e => setQuestion(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        askExpert();
                      }
                    }}
                    placeholder="Ask a follow-up question..."
                    className="w-full bg-slate-900 border border-lab-border rounded-xl p-4 text-sm focus:ring-2 focus:ring-emerald-500 outline-none min-h-[80px] resize-none"
                  />
                  <div className="absolute bottom-3 right-3">
                    <Button 
                      onClick={askExpert} 
                      disabled={isAsking || !question.trim()}
                      className="!py-2 !px-4 text-xs"
                    >
                      {isAsking ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                      Send
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </>
  )}

      {activeTab === 'lab' && (
        <div className="space-y-6">
          <div className="flex bg-slate-800 p-1 rounded-xl border border-lab-border w-fit mx-auto overflow-x-auto max-w-full">
            {[
              { id: 'chemical', label: 'Chemical Analysis', icon: FlaskConical },
              { id: 'fingerprint', label: 'Fingerprint Analysis', icon: Fingerprint },
              { id: 'microscopy', label: 'Microscopy', icon: Microscope },
              { id: 'serology', label: 'Serology', icon: Droplet }
            ].map(section => (
              <button 
                key={section.id}
                onClick={() => setActiveLabSection(section.id as any)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${activeLabSection === section.id ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <section.icon className="w-3 h-3" />
                {section.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeLabSection === 'chemical' && (
              <motion.div key="chemical" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <ForensicLabBench 
                  evidencePowder={scenario.evidence.powder} 
                  evidenceInkRf={scenario.evidence.inkRf}
                  onLog={addLabLog}
                />
              </motion.div>
            )}
            {activeLabSection === 'fingerprint' && (
              <motion.div key="fingerprint" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <FingerprintAnalysis evidence={scenario.evidence} onLog={addLabLog} />
              </motion.div>
            )}
            {activeLabSection === 'microscopy' && (
              <motion.div key="microscopy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <MicroscopyAnalysis evidence={scenario.evidence} onLog={addLabLog} />
              </motion.div>
            )}
            {activeLabSection === 'serology' && (
              <motion.div key="serology" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <SerologyAnalysis evidence={scenario.evidence} onLog={addLabLog} />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <LabLog logs={labLogs} />
            </div>
            <div className="flex items-center justify-center">
              <Button onClick={() => setActiveTab('briefing')} className="w-full h-full min-h-[100px] text-lg">
                <ClipboardList className="w-6 h-6" />
                Return to Case Report & Submit Findings
              </Button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// --- Fingerprint Analysis Component ---

function FingerprintAnalysis({ evidence, onLog }: { evidence: Scenario['evidence'], onLog: (msg: string, type: LabLogEntry['type'], details?: string) => void }) {
  const [dusted, setDusted] = useState(false);
  const [identifiedPattern, setIdentifiedPattern] = useState<FingerprintPattern | ''>('');
  const [foundMinutiae, setFoundMinutiae] = useState<MinutiaeType[]>([]);
  const [hoveredMinutiae, setHoveredMinutiae] = useState<MinutiaeType | null>(null);

  const handleDust = () => {
    setDusted(true);
    onLog('Latent Print Recovered', 'fingerprint', 'Used aluminum powder to reveal latent fingerprint from crime scene evidence.');
  };

  const toggleMinutiae = (m: MinutiaeType) => {
    const isAdding = !foundMinutiae.includes(m);
    setFoundMinutiae(prev => isAdding ? [...prev, m] : prev.filter(x => x !== m));
    if (isAdding) {
      onLog(`Minutiae Identified: ${m}`, 'fingerprint', `Marked a ${m.toLowerCase()} on the evidence fingerprint.`);
    }
  };

  const handleIdentifyPattern = (p: FingerprintPattern) => {
    setIdentifiedPattern(p);
    onLog(`Pattern Classified: ${p}`, 'fingerprint', `Classified the evidence fingerprint as a ${p.toLowerCase()} pattern.`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <Card title="Fingerprint Evidence" subtitle="Lifted from the scene">
          <div className="relative aspect-square w-full max-w-md mx-auto bg-slate-900 rounded-2xl border border-lab-border overflow-hidden group">
            {!dusted ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-slate-900/80 backdrop-blur-sm z-10">
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4 border-2 border-dashed border-slate-600">
                  <Fingerprint className="w-10 h-10 text-slate-500" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2 tracking-tight">Latent Print Detected</h4>
                <p className="text-sm text-slate-400 mb-6">The surface has a latent fingerprint. Use the dusting brush to reveal it.</p>
                <Button onClick={handleDust} className="shadow-lg shadow-indigo-500/20">
                  <Search className="w-4 h-4" />
                  Dust for Prints
                </Button>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex items-center justify-center p-12"
              >
                <div className="relative">
                  <FingerprintIcon 
                    pattern={evidence.fingerprint} 
                    className="w-64 h-64 text-blue-400 opacity-80 filter drop-shadow-[0_0_15px_rgba(96,165,250,0.3)]" 
                  />
                  
                  {/* Minutiae Hotspots (Simulated) */}
                  <div className="absolute inset-0">
                    {MINUTIAE_TYPES.map((m, i) => (
                      <button
                        key={m}
                        onMouseEnter={() => setHoveredMinutiae(m)}
                        onMouseLeave={() => setHoveredMinutiae(null)}
                        onClick={() => toggleMinutiae(m)}
                        className={`absolute w-6 h-6 rounded-full border-2 transition-all transform hover:scale-125 ${
                          foundMinutiae.includes(m) 
                            ? 'border-orange-500 bg-orange-500/20' 
                            : 'border-transparent hover:border-slate-500'
                        }`}
                        style={{
                          top: `${20 + (i * 15) + Math.sin(i) * 10}%`,
                          left: `${20 + (i * 12) + Math.cos(i) * 15}%`
                        }}
                      >
                        {foundMinutiae.includes(m) && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-orange-400 whitespace-nowrap bg-slate-900 px-1.5 py-0.5 rounded border border-orange-500/30">
                            {m}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            
            {dusted && (
              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-none">
                <div className="bg-slate-900/80 backdrop-blur-md p-2 rounded-lg border border-lab-border text-[10px] font-mono text-slate-400">
                  MAGNIFICATION: 40X<br />
                  CONTRAST: AUTO
                </div>
                {hoveredMinutiae && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg"
                  >
                    Potential {hoveredMinutiae} detected
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </Card>

        <Card title="Analysis Log">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-lab-border">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${dusted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-900 text-slate-600'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">Latent Print Recovery</span>
              </div>
              <span className={`text-xs font-bold uppercase ${dusted ? 'text-emerald-400' : 'text-slate-500'}`}>
                {dusted ? 'Completed' : 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-lab-border">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${identifiedPattern ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-900 text-slate-600'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">Pattern Classification</span>
              </div>
              <span className={`text-xs font-bold uppercase ${identifiedPattern ? 'text-emerald-400' : 'text-slate-500'}`}>
                {identifiedPattern || 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-lab-border">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${foundMinutiae.length > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-900 text-slate-600'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">Minutiae Mapping</span>
              </div>
              <span className={`text-xs font-bold uppercase ${foundMinutiae.length > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                {foundMinutiae.length} Found
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Classification" subtitle="Manual identification">
          <div className="space-y-4">
            <p className="text-xs text-slate-400 italic leading-relaxed">Examine the print carefully and select the pattern that matches your observation.</p>
            <div className="grid grid-cols-2 gap-3">
              {FINGERPRINT_PATTERNS.map(p => (
                <button
                  key={p}
                  onClick={() => handleIdentifyPattern(p)}
                  className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-2 ${identifiedPattern === p ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'bg-slate-900 border-lab-border text-slate-400 hover:border-slate-500'}`}
                >
                  <FingerprintIcon pattern={p} className="w-8 h-8" />
                  {p}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Minutiae Reference" subtitle="Common ridge characteristics">
          <div className="space-y-3">
            {MINUTIAE_TYPES.map(m => (
              <div key={m} className={`p-3 rounded-xl border transition-all ${foundMinutiae.includes(m) ? 'bg-orange-500/10 border-orange-500/50' : 'bg-slate-900 border-lab-border opacity-60'}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-bold ${foundMinutiae.includes(m) ? 'text-orange-400' : 'text-slate-400'}`}>{m}</span>
                  {foundMinutiae.includes(m) && <CheckCircle2 className="w-3 h-3 text-orange-400" />}
                </div>
                <p className="text-[10px] text-slate-500 leading-tight">
                  {m === 'Bifurcation' && 'A single ridge that splits into two ridges.'}
                  {m === 'Ridge Ending' && 'The point where a ridge terminates.'}
                  {m === 'Island' && 'A small ridge that is not connected to other ridges.'}
                  {m === 'Delta' && 'A triangular ridge pattern.'}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// --- Microscopy Analysis Component ---

function MicroscopyAnalysis({ evidence, onLog }: { evidence: Scenario['evidence'], onLog: (msg: string, type: LabLogEntry['type'], details?: string) => void }) {
  const [magnification, setMagnification] = useState(10);
  const [focus, setFocus] = useState(50);
  const [identifiedFiber, setIdentifiedFiber] = useState<FiberType | ''>('');
  const containerRef = useRef<HTMLDivElement>(null);

  const getFiberBlur = () => {
    const diff = Math.abs(focus - 70); // Focus point is 70
    return Math.max(0, diff / 5);
  };

  return (
    <div ref={containerRef} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <Card 
          title="Microscope View" 
          subtitle="Evidence Slide #F-204"
          drag
          dragConstraints={containerRef}
          dragElastic={0.1}
          dragMomentum={false}
          whileDrag={{ zIndex: 50, scale: 1.02 }}
        >
          <div className="relative aspect-video bg-black rounded-2xl border-4 border-slate-800 overflow-hidden shadow-2xl">
            {/* Microscope Lens Effect */}
            <div className="absolute inset-0 pointer-events-none z-20 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] border-[40px] border-black rounded-full scale-150"></div>
            
            <motion.div 
              animate={{ 
                scale: magnification / 5,
                filter: `blur(${getFiberBlur()}px)`
              }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div 
                className="w-64 h-2 rounded-full shadow-lg"
                style={{ 
                  backgroundColor: evidence.fiber === 'Cotton' ? '#e2e8f0' : 
                                   evidence.fiber === 'Wool' ? '#94a3b8' :
                                   evidence.fiber === 'Silk' ? '#f8fafc' :
                                   evidence.fiber === 'Polyester' ? '#cbd5e1' :
                                   evidence.fiber === 'Nylon' ? '#94a3b8' : '#e2e8f0',
                  boxShadow: '0 0 20px rgba(255,255,255,0.2)'
                }}
              >
                {/* Fiber Texture Details */}
                <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
              </div>
            </motion.div>

            <div className="absolute bottom-6 left-6 z-30 bg-black/60 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10">
              <div className="flex items-center gap-4 text-[10px] font-mono text-emerald-400">
                <span>MAG: {magnification}X</span>
                <span>FOCUS: {focus}%</span>
                <span className="animate-pulse">● LIVE</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-6">
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Magnification</label>
              <input 
                type="range" min="10" max="100" step="10" 
                value={magnification} 
                onChange={e => setMagnification(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>10X</span>
                <span>100X</span>
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fine Focus</label>
              <input 
                type="range" min="0" max="100" 
                value={focus} 
                onChange={e => setFocus(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>COARSE</span>
                <span>FINE</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Fiber Identification" subtitle="Compare with standards">
          <div className="space-y-4">
            <p className="text-xs text-slate-400 italic leading-relaxed">Adjust focus to see the fiber's surface characteristics. Select the matching type.</p>
            <div className="space-y-2">
              {FIBER_TYPES.map(f => (
                <button
                  key={f}
                  onClick={() => setIdentifiedFiber(f)}
                  className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between ${identifiedFiber === f ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'bg-slate-900 border-lab-border text-slate-400 hover:border-slate-500'}`}
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-bold">{f}</span>
                    <span className="text-[10px] opacity-60">
                      {f === 'Cotton' && 'Flat, twisted ribbon-like fibers.'}
                      {f === 'Wool' && 'Overlapping surface scales.'}
                      {f === 'Silk' && 'Smooth, triangular cross-section.'}
                      {f === 'Polyester' && 'Uniform, smooth, rod-like.'}
                      {f === 'Nylon' && 'Uniform, smooth, perfectly round.'}
                    </span>
                  </div>
                  {identifiedFiber === f && <CheckCircle2 className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Lab Notes">
          <div className="p-4 bg-slate-900 rounded-xl border border-dashed border-slate-700">
            <p className="text-xs text-slate-500 font-mono italic">
              "The evidence fiber appears {magnification > 50 ? 'highly structured' : 'consistent'} under {magnification}X magnification. {focus > 60 && focus < 80 ? 'Surface details are sharp.' : 'Adjust focus for better clarity.'}"
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

// --- Serology Analysis Component ---

function SerologyAnalysis({ evidence, onLog }: { evidence: Scenario['evidence'], onLog: (msg: string, type: LabLogEntry['type'], details?: string) => void }) {
  const [reagents, setReagents] = useState({ antiA: false, antiB: false, antiRh: false });
  const [identifiedType, setIdentifiedType] = useState<BloodType | ''>('');

  const getAgglutination = (reagent: 'antiA' | 'antiB' | 'antiRh') => {
    if (!reagents[reagent]) return false;
    
    const type = evidence.bloodType;
    if (reagent === 'antiA') return type.includes('A') || type === 'AB+';
    if (reagent === 'antiB') return type.includes('B') || type === 'AB+';
    if (reagent === 'antiRh') return type.includes('+');
    return false;
  };

  const handleAddReagent = (reagent: 'antiA' | 'antiB' | 'antiRh') => {
    if (reagents[reagent]) return;
    setReagents({ ...reagents, [reagent]: true });
    onLog(`Added ${reagent === 'antiA' ? 'Anti-A' : reagent === 'antiB' ? 'Anti-B' : 'Anti-Rh'} reagent to blood sample`, 'serology');
  };

  const handleIdentifyType = (type: BloodType) => {
    setIdentifiedType(type);
    onLog(`Identified blood sample as Type ${type}`, 'serology');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <Card title="Blood Typing" subtitle="Agglutination Test">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
            {(['antiA', 'antiB', 'antiRh'] as const).map(reagent => (
              <div key={reagent} className="space-y-4">
                <div className="text-center">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    {reagent === 'antiA' ? 'Anti-A' : reagent === 'antiB' ? 'Anti-B' : 'Anti-Rh'}
                  </span>
                </div>
                <div className="relative aspect-square bg-slate-900 rounded-full border-4 border-slate-800 flex items-center justify-center overflow-hidden shadow-inner">
                  {/* Blood Sample */}
                  <div className={`absolute inset-0 transition-all duration-1000 ${reagents[reagent] ? 'bg-red-900/40' : 'bg-red-600/20'}`}></div>
                  
                  {reagents[reagent] && (
                    <motion.div 
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute inset-0 flex flex-wrap gap-1 p-4"
                    >
                      {getAgglutination(reagent) ? (
                        // Clumping effect
                        Array.from({ length: 12 }).map((_, i) => (
                          <div key={i} className="w-3 h-3 bg-red-800 rounded-full blur-[1px] shadow-lg" style={{ 
                            marginTop: Math.random() * 20,
                            marginLeft: Math.random() * 20
                          }}></div>
                        ))
                      ) : (
                        // Smooth effect
                        <div className="absolute inset-0 bg-red-600/30 blur-md"></div>
                      )}
                    </motion.div>
                  )}

                  {!reagents[reagent] && (
                    <button 
                      onClick={() => handleAddReagent(reagent)}
                      className="z-10 w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-all group"
                    >
                      <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                    </button>
                  )}
                </div>
                <div className="text-center">
                  <span className={`text-[10px] font-bold uppercase ${reagents[reagent] ? (getAgglutination(reagent) ? 'text-red-400' : 'text-emerald-400') : 'text-slate-600'}`}>
                    {reagents[reagent] ? (getAgglutination(reagent) ? 'Agglutination' : 'No Reaction') : 'Add Reagent'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Serology Log">
          <div className="space-y-3">
            <div className="p-3 bg-slate-800/50 rounded-xl border border-lab-border flex items-center justify-between">
              <span className="text-xs text-slate-400">Sample ID:</span>
              <span className="text-xs font-mono text-white">#B-772-SCENE</span>
            </div>
            <div className="p-3 bg-slate-800/50 rounded-xl border border-lab-border">
              <p className="text-[10px] text-slate-500 leading-relaxed italic">
                "Apply Anti-A, Anti-B, and Anti-Rh serums to the blood sample. Observe for clumping (agglutination). Clumping indicates the presence of the corresponding antigen."
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Blood Type" subtitle="Manual identification">
          <div className="grid grid-cols-2 gap-3">
            {BLOOD_TYPES.map(t => (
              <button
                key={t}
                onClick={() => handleIdentifyType(t)}
                className={`p-4 rounded-xl border text-sm font-bold transition-all flex flex-col items-center gap-1 ${identifiedType === t ? 'bg-red-600 border-red-400 text-white shadow-lg' : 'bg-slate-900 border-lab-border text-slate-400 hover:border-slate-500'}`}
              >
                <Droplet className={`w-5 h-5 ${identifiedType === t ? 'text-white' : 'text-red-500'}`} />
                {t}
              </button>
            ))}
          </div>
        </Card>

        <Card title="Reference Table">
          <div className="text-[10px] text-slate-400 space-y-2">
            <div className="flex justify-between border-b border-lab-border pb-1">
              <span className="font-bold">Type</span>
              <span>Antigens</span>
            </div>
            <div className="flex justify-between">
              <span>A</span>
              <span>A Antigen</span>
            </div>
            <div className="flex justify-between">
              <span>B</span>
              <span>B Antigen</span>
            </div>
            <div className="flex justify-between">
              <span>AB</span>
              <span>A & B Antigens</span>
            </div>
            <div className="flex justify-between">
              <span>O</span>
              <span>None</span>
            </div>
            <div className="pt-2 italic text-[9px]">
              *Rh+ indicates presence of Rh factor.
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function LearnMode({ onBack }: { onBack: () => void }) {
  const [activeTab, setActiveTab] = useState<'reading' | 'research'>('reading');
  const [researchLogs, setResearchLogs] = useState<LabLogEntry[]>([]);

  const addResearchLog = (message: string, type: LabLogEntry['type'], details?: string) => {
    const newLog: LabLogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      message,
      type,
      details
    };
    setResearchLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={onBack}>
          <ChevronLeft className="w-4 h-4" /> Back to Lab
        </Button>
        <div className="flex bg-slate-800 p-1.5 rounded-[1.5rem] border-2 border-lab-border shadow-lg">
          <button 
            onClick={() => setActiveTab('reading')}
            className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'reading' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Reading Material
          </button>
          <button 
            onClick={() => setActiveTab('research')}
            className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'research' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Research Lab
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'reading' ? (
          <motion.div key="reading" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card title="Powder Analysis">
              <div className="space-y-4 text-sm text-slate-300">
                <p>Forensic scientists use chemical reactions to identify unknown white powders found at crime scenes.</p>
                <ul className="space-y-2">
                  <li className="flex flex-col">
                    <span className="text-emerald-500 font-bold">Visual Analysis:</span>
                    <span className="text-xs opacity-80">Check for crystalline (Salt, Sugar), fine (Baking Soda, Flour), or gritty (Sand, Limestone) textures.</span>
                  </li>
                  <li className="flex flex-col">
                    <span className="text-emerald-500 font-bold">Solubility & Water:</span>
                    <span className="text-xs opacity-80">Soluble powders dissolve. Insoluble ones sink, form pastes (Cornstarch), or harden (Gypsum).</span>
                  </li>
                  <li className="flex flex-col">
                    <span className="text-emerald-500 font-bold">pH Test:</span>
                    <span className="text-xs opacity-80">Universal indicator shows acidity/alkalinity. Baking Soda is basic (pH 9), others are neutral (pH 7).</span>
                  </li>
                  <li className="flex flex-col">
                    <span className="text-emerald-500 font-bold">Vinegar Test:</span>
                    <span className="text-xs opacity-80">Carbonates fizz. Baking Soda fizzes vigorously; Calcium Carbonate fizzes slowly.</span>
                  </li>
                  <li className="flex flex-col">
                    <span className="text-emerald-500 font-bold">Iodine Test:</span>
                    <span className="text-xs opacity-80">Turns black/purple with starch (Cornstarch).</span>
                  </li>
                </ul>
              </div>
            </Card>
            <Card title="Fingerprint Patterns">
              <div className="space-y-4 text-sm text-slate-300">
                <p>Fingerprints are categorized into three main patterns based on the flow of ridges.</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-slate-800 rounded-lg border border-lab-border">
                    <div className="aspect-square bg-slate-700 rounded mb-2 flex items-center justify-center p-2">
                      <FingerprintIcon pattern="Ulnar Loop" className="w-10 h-10 text-blue-400" />
                    </div>
                    <span className="text-[10px] font-bold uppercase">Loop</span>
                  </div>
                  <div className="p-2 bg-slate-800 rounded-lg border border-lab-border">
                    <div className="aspect-square bg-slate-700 rounded mb-2 flex items-center justify-center p-2">
                      <FingerprintIcon pattern="Plain Whorl" className="w-10 h-10 text-purple-400" />
                    </div>
                    <span className="text-[10px] font-bold uppercase">Whorl</span>
                  </div>
                  <div className="p-2 bg-slate-800 rounded-lg border border-lab-border">
                    <div className="aspect-square bg-slate-700 rounded mb-2 flex items-center justify-center p-2">
                      <FingerprintIcon pattern="Plain Arch" className="w-10 h-10 text-orange-400" />
                    </div>
                    <span className="text-[10px] font-bold uppercase">Arch</span>
                  </div>
                </div>
                <p className="text-xs italic opacity-70">Loops are most common (65%), followed by whorls (30%) and arches (5%).</p>
              </div>
            </Card>
            <Card title="Chromatography">
              <div className="space-y-4 text-sm text-slate-300">
                <p>Chromatography separates ink components. The <span className="text-emerald-500 font-bold">Rf Value</span> is a ratio used to identify specific inks.</p>
                <div className="bg-slate-900 p-3 rounded-lg border border-lab-border font-mono text-[10px] text-emerald-400">
                  Rf = Distance Solute / Distance Solvent
                </div>
                <p>If the ink travels 4cm and the water (solvent) travels 10cm, the Rf value is 0.4.</p>
              </div>
            </Card>
            <Card title="Minutiae Analysis">
              <div className="space-y-4 text-sm text-slate-300">
                <p>Beyond patterns, scientists look for <span className="text-orange-400 font-bold">Minutiae</span>—tiny ridge details that make every print unique.</p>
                <ul className="space-y-2 text-xs">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                    <span><strong className="text-slate-200">Bifurcation:</strong> Where a single ridge splits into two.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                    <span><strong className="text-slate-200">Ridge Ending:</strong> Where a ridge simply stops.</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                    <span><strong className="text-slate-200">Short Ridge:</strong> A tiny ridge segment.</span>
                  </li>
                </ul>
              </div>
            </Card>
            <Card title="Microscopy & Fibers">
              <div className="space-y-4 text-sm text-slate-300">
                <p>Fibers are "trace evidence" that can link a suspect to a crime scene.</p>
                <div className="space-y-2">
                  <div className="p-2 bg-slate-800/50 rounded-lg border border-lab-border">
                    <span className="text-pink-400 font-bold text-xs uppercase">Natural:</span>
                    <p className="text-[10px] opacity-80">Cotton (twisted ribbon), Wool (scaly surface), Silk (smooth).</p>
                  </div>
                  <div className="p-2 bg-slate-800/50 rounded-lg border border-lab-border">
                    <span className="text-pink-400 font-bold text-xs uppercase">Synthetic:</span>
                    <p className="text-[10px] opacity-80">Nylon, Polyester, Rayon. These look like smooth, uniform rods under a microscope.</p>
                  </div>
                </div>
              </div>
            </Card>
            <Card title="Serology (Blood)">
              <div className="space-y-4 text-sm text-slate-300">
                <p>Blood typing helps narrow down suspects using the <span className="text-red-500 font-bold uppercase">ABO System</span>.</p>
                <p className="text-xs">We test blood by mixing it with <span className="text-red-400 italic">Antisera</span>. If it clumps (agglutinates), it means that antigen is present.</p>
                <ul className="text-[10px] space-y-1 opacity-80">
                  <li>• <strong className="text-slate-200">Type A:</strong> Clumps with Anti-A</li>
                  <li>• <strong className="text-slate-200">Type B:</strong> Clumps with Anti-B</li>
                  <li>• <strong className="text-slate-200">Type AB:</strong> Clumps with both</li>
                  <li>• <strong className="text-slate-200">Type O:</strong> Clumps with neither</li>
                </ul>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div key="research" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3 space-y-8">
                <ForensicLabBench 
                  evidencePowder="Baking Soda" 
                  evidenceInkRf={0.6} 
                  onLog={addResearchLog} 
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FingerprintSimulation />
                  <ChromatographySimulation />
                </div>
              </div>
              <div className="lg:col-span-1">
                <LabLog logs={researchLogs} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// --- Simulation Components ---

// --- Simulation Components ---

type LabTool = 'scoop' | 'water' | 'vinegar' | 'iodine' | 'ph' | 'chromatography' | 'pen' | 'eraser' | 'stir' | 'microscope' | null;

interface SpotState {
  id: number;
  label: string;
  powder: PowderType | null;
  tests: {
    water: boolean;
    vinegar: boolean;
    iodine: boolean;
    ph: boolean;
    chromatography: boolean;
  };
  mixProgress: number;
  userRf?: string;
}

// --- Shared Lab Log Component ---

interface LabLogEntry {
  id: string;
  timestamp: string;
  type: 'chemical' | 'fingerprint' | 'microscopy' | 'serology';
  message: string;
  details?: string;
}

function LabLog({ logs }: { logs: LabLogEntry[] }) {
  return (
    <Card title="Lab Log" subtitle="Real-time analysis tracking">
      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
        {logs.length === 0 ? (
          <div className="text-center py-8 space-y-3 opacity-40">
            <ClipboardList className="w-8 h-8 mx-auto text-slate-600" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 italic">No data logged yet</p>
          </div>
        ) : (
          logs.slice().reverse().map((log) => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              key={log.id} 
              className="p-3 bg-slate-900/50 rounded-xl border border-lab-border flex gap-3 group hover:border-indigo-500/30 transition-all"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                log.type === 'chemical' ? 'bg-emerald-500/10 text-emerald-400' :
                log.type === 'fingerprint' ? 'bg-blue-500/10 text-blue-400' :
                log.type === 'microscopy' ? 'bg-pink-500/10 text-pink-400' :
                'bg-red-500/10 text-red-400'
              }`}>
                {log.type === 'chemical' ? <FlaskConical className="w-4 h-4" /> :
                 log.type === 'fingerprint' ? <Fingerprint className="w-4 h-4" /> :
                 log.type === 'microscopy' ? <Microscope className="w-4 h-4" /> :
                 <Droplet className="w-4 h-4" />}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 truncate">{log.message}</span>
                  <span className="text-[8px] font-mono text-slate-600 shrink-0">{log.timestamp}</span>
                </div>
                {log.details && <p className="text-[9px] text-slate-500 mt-1 italic line-clamp-2">{log.details}</p>}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </Card>
  );
}

function ForensicLabBench({ evidencePowder, evidenceInkRf, onLog }: { evidencePowder?: PowderType, evidenceInkRf?: number, onLog: (msg: string, type: LabLogEntry['type'], details?: string) => void }) {
  const benchRef = useRef<HTMLDivElement>(null);
  const [activeTool, setActiveTool] = useState<LabTool>(null);
  const [selectedPowder, setSelectedPowder] = useState<PowderType | 'Unknown Evidence' | ''>(evidencePowder ? 'Unknown Evidence' : '');
  const [selectedInk, setSelectedInk] = useState<'Evidence' | 'Standard' | ''>(evidenceInkRf ? 'Evidence' : '');
  const [spots, setSpots] = useState<SpotState[]>(
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      label: '',
      powder: null,
      tests: { water: false, vinegar: false, iodine: false, ph: false, chromatography: false },
      mixProgress: 0
    }))
  );

  const [editingSpotId, setEditingSpotId] = useState<number | null>(null);
  const [stirringId, setStirringId] = useState<number | null>(null);
  const [hoveredSpotId, setHoveredSpotId] = useState<number | null>(null);
  const [selectedMicroscopeSpotId, setSelectedMicroscopeSpotId] = useState<number | null>(null);
  const [showLearnModal, setShowLearnModal] = useState(false);

  const [showRuler, setShowRuler] = useState(false);

  const handleSpotClick = (id: number) => {
    if (!activeTool) return;

    if (activeTool === 'pen') {
      setEditingSpotId(id);
      return;
    }

    setSpots(prev => prev.map(spot => {
      if (spot.id !== id) return spot;

      const newSpot = { ...spot };

      if (activeTool === 'scoop' && selectedPowder) {
        if (selectedPowder === 'Unknown Evidence' && evidencePowder) {
          newSpot.powder = evidencePowder;
          newSpot.label = 'Evidence';
        } else {
          newSpot.powder = selectedPowder as PowderType;
        }
        onLog(`Sample Added: ${newSpot.label || newSpot.powder}`, 'chemical', `Placed a sample of ${newSpot.powder} on the testing sheet.`);
      } else if (activeTool === 'chromatography' && selectedInk) {
        newSpot.powder = 'Baking Soda'; // Dummy powder for Rf display if none
        newSpot.label = selectedInk === 'Evidence' ? 'Ink Evidence' : 'Ink Standard';
        newSpot.tests.chromatography = true;
        onLog(`Chromatography Started: ${newSpot.label}`, 'chemical', `Began ink separation analysis for ${newSpot.label}.`);
      } else if (activeTool === 'eraser') {
        onLog('Spot Cleared', 'chemical', `Removed sample and cleaned spot ${id + 1}.`);
        return {
          id,
          label: '',
          powder: null,
          tests: { water: false, vinegar: false, iodine: false, ph: false, chromatography: false },
          mixProgress: 0
        };
      } else if (activeTool === 'stir' && newSpot.powder && (newSpot.tests.water || newSpot.tests.vinegar || newSpot.tests.iodine)) {
        setStirringId(id);
        setTimeout(() => setStirringId(null), 500);
        const difficulty = POWDERS[newSpot.powder].mixability;
        const increment = Math.max(5, 30 / difficulty);
        const oldProgress = newSpot.mixProgress;
        newSpot.mixProgress = Math.min(100, newSpot.mixProgress + increment);
        if (oldProgress === 0) {
          onLog('Sample Stirred', 'chemical', `Began stirring the sample in ${newSpot.label || `Spot ${id + 1}`}.`);
        }
      } else if (activeTool === 'microscope') {
        setSelectedMicroscopeSpotId(id);
        onLog('Microscope Focused', 'chemical', `Focused the microscope on ${newSpot.label || `Spot ${id + 1}`}.`);
      } else if (['water', 'vinegar', 'iodine', 'ph', 'chromatography'].includes(activeTool as string)) {
        if (newSpot.powder) {
          newSpot.tests = { ...newSpot.tests, [activeTool as string]: true };
          onLog(`Chemical Test: ${activeTool?.toUpperCase()}`, 'chemical', `Performed ${activeTool} test on ${newSpot.label || `Spot ${id + 1}`}.`);
        }
      }

      return newSpot;
    }));
  };

  const handleRfChange = (spotId: number, val: string) => {
    setSpots(prev => prev.map(s => s.id === spotId ? { ...s, userRf: val } : s));
    const spot = spots.find(s => s.id === spotId);
    onLog('Rf Value Recorded', 'chemical', `Recorded Rf value of ${val} for ${spot?.label || `Spot ${spotId + 1}`}.`);
  };

  const updateLabel = (id: number, label: string) => {
    setSpots(prev => prev.map(s => s.id === id ? { ...s, label } : s));
  };

  const clearAll = () => {
    setSpots(prev => prev.map(spot => ({
      id: spot.id,
      label: '',
      powder: null,
      tests: { water: false, vinegar: false, iodine: false, ph: false, chromatography: false },
      mixProgress: 0
    })));
    onLog('Lab Sheet Reset', 'chemical', 'Cleared all samples and test results from the sheet.');
  };

  const getReactionDisplay = (spot: SpotState) => {
    if (!spot.powder) return null;
    
    const powderData = POWDERS[spot.powder];
    
    // Texture variations
    const isCrystalline = spot.powder === 'Table Salt' || spot.powder === 'Sugar';
    const isGritty = spot.powder === 'Sand' || spot.powder === 'Calcium Carbonate';
    const isFine = spot.powder === 'Baking Soda' || spot.powder === 'Cornstarch' || spot.powder === 'Gypsum';
    
    return (
      <div className="relative w-20 h-20 flex items-center justify-center">
        {/* Base Powder Texture */}
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className={`absolute w-14 h-14 rounded-full shadow-inner transition-all duration-500 ${
            isCrystalline ? 'bg-white/95 brightness-110' : 
            isGritty ? 'bg-slate-300/90' : 
            isFine ? 'bg-white/100 blur-[1px]' : 'bg-white'
          }`}
          style={{
            clipPath: isCrystalline ? 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)' : 'none',
            boxShadow: isGritty ? 'inset 0 0 10px rgba(0,0,0,0.2)' : 'none',
            filter: spot.tests.water && (spot.powder === 'Cornstarch') 
              ? `blur(${1 + (spot.mixProgress / 20)}px) contrast(${1 + (spot.mixProgress / 100)})` 
              : 'none',
            opacity: spot.mixProgress > 50 && (spot.powder === 'Table Salt' || spot.powder === 'Sugar' || spot.powder === 'Baking Soda') ? 0.3 : 1
          }}
        >
          {/* Grainy Texture for Gritty Powders */}
          {isGritty && (
            <div className="absolute inset-0 opacity-40 mix-blend-overlay" 
                 style={{ backgroundImage: 'radial-gradient(#444 1px, transparent 1px)', backgroundSize: '4px 4px' }} />
          )}
          {/* Soft Texture for Fine Powders */}
          {isFine && (
            <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent rounded-full" />
          )}
          {/* Clumpy Texture for Starch + Water */}
          {spot.tests.water && (spot.powder === 'Cornstarch') && (
            <div className="absolute inset-0 opacity-60" 
                 style={{ backgroundImage: 'radial-gradient(#ddd 2px, transparent 2px)', backgroundSize: '8px 8px' }} />
          )}
        </motion.div>

        {/* Crystalline Sparkle Effect */}
        {isCrystalline && (
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={`sparkle-${i}`}
                animate={{ 
                  opacity: [0, 1, 0], 
                  scale: [0.5, 1.2, 0.5],
                  rotate: [0, 180, 360]
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 1 + Math.random(), 
                  delay: i * 0.2 
                }}
                className="absolute w-1 h-1 bg-white rounded-full shadow-[0_0_8px_white]"
                style={{ 
                  left: `${25 + Math.random() * 50}%`, 
                  top: `${25 + Math.random() * 50}%`,
                  filter: 'blur(0.5px)'
                }}
              />
            ))}
          </div>
        )}
        
        {/* Reaction Overlays - Layered */}
        <AnimatePresence>
          {spot.tests.iodine && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className={`absolute inset-0 rounded-full blur-md mix-blend-multiply transition-colors duration-700 ${
                powderData.iodine.includes('black') || powderData.iodine.includes('purple') 
                  ? 'bg-indigo-950/90' 
                  : 'bg-amber-600/60'
              }`} 
            />
          )}
          
          {spot.tests.ph && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className={`absolute inset-0 rounded-full blur-lg mix-blend-overlay transition-colors duration-700 ${
                powderData.ph.includes('9') ? 'bg-blue-500/80' : 'bg-emerald-400/80'
              }`} 
            />
          )}

          {spot.tests.water && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="absolute inset-0 bg-blue-200/20 rounded-full blur-sm"
            />
          )}

          {spot.tests.vinegar && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              className="absolute inset-0 bg-white/40 rounded-full blur-sm border border-white/20 shadow-inner"
            />
          )}

          {spot.tests.chromatography && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="absolute inset-0 flex items-center justify-center gap-2"
            >
              <ChromatographyStrip rf={spot.label?.includes('Evidence') ? evidenceInkRf || 0.6 : powderData.rf} className="w-4 h-12 shadow-lg" />
              {showRuler && (
                <div className="h-12 w-3 bg-slate-800 border border-slate-700 rounded-sm flex flex-col justify-between p-0.5 text-[5px] font-mono text-slate-500">
                  <span>10</span>
                  <span>5</span>
                  <span>0</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stirring Animation */}
        {stirringId === spot.id && (
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
          >
            <div className="w-1 h-12 bg-slate-400/60 rounded-full blur-[1px]" />
          </motion.div>
        )}

        {/* Vinegar Bubbles */}
        {spot.tests.vinegar && (powderData.vinegar.includes('Fizz') || powderData.vinegar.includes('bubble')) && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {[...Array(powderData.vinegar.includes('vigorously') ? 15 : 6)].map((_, i) => (
              <motion.div 
                key={`bubble-${i}`}
                animate={{ 
                  y: [-5, -40 - Math.random() * 20], 
                  x: [(Math.random() - 0.5) * 40],
                  opacity: [0, 1, 0], 
                  scale: [0.2, 1.2, 0.2] 
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 0.3 + Math.random() * 0.4, 
                  delay: i * 0.04 
                }}
                className="absolute w-2 h-2 bg-white/80 rounded-full border border-blue-100/50 shadow-sm"
              />
            ))}
          </div>
        )}

        {/* Mixing Progress Ring */}
        {activeTool === 'stir' && spot.powder && (spot.tests.water || spot.tests.vinegar || spot.tests.iodine) && spot.mixProgress === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-amber-500/90 text-[8px] font-bold text-white px-1.5 py-0.5 rounded shadow-lg animate-pulse">CLICK TO MIX</div>
          </div>
        )}

        {spot.mixProgress > 0 && spot.mixProgress < 100 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="50%"
                cy="50%"
                r="45%"
                fill="none"
                stroke="rgba(251, 191, 36, 0.4)"
                strokeWidth="4"
                strokeDasharray="283"
                strokeDashoffset={283 - (spot.mixProgress / 100) * 283}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute text-[8px] font-bold text-amber-500">MIXING</div>
          </div>
        )}
        {spot.mixProgress === 100 && (
          <div className="absolute -top-1 -right-1 bg-emerald-500 rounded-full p-0.5 shadow-lg">
            <CheckCircle2 className="w-3 h-3 text-white" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div ref={benchRef} className="space-y-8">
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-4">
        <div className="bg-emerald-500 p-2 rounded-lg">
          <Lightbulb className="w-5 h-5 text-white" />
        </div>
        <div className="space-y-1">
          <h5 className="text-sm font-bold text-emerald-500 uppercase tracking-widest">Lab Instructions</h5>
          <p className="text-xs text-slate-400 leading-relaxed break-words">
            1. Select a <span className="text-emerald-400 font-bold">Scoop</span> and choose a substance to place it on the paper. 
            2. Use the <span className="text-blue-400 font-bold">Pen</span> to label your spots (click a spot to type). 
            3. Apply <span className="text-indigo-400 font-bold">Reagents</span> to see chemical reactions. 
            4. Use the <span className="text-red-400 font-bold">Eraser</span> to clear specific spots.
            5. Use the <span className="text-amber-400 font-bold">Stir</span> tool after adding liquids (Water, Vinegar, or Iodine) to test solubility and viscosity. Some substances are harder to mix than others!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Tools Tray & Microscope */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Lab Equipment" icon={FlaskConical}>
            <div className="space-y-6">
              <div className="p-4 bg-blue-500/10 rounded-2xl border-2 border-blue-500/30 mb-4">
                <h6 className="text-[10px] font-black text-blue-400 uppercase mb-2 flex items-center gap-2">
                  <Search className="w-3 h-3" /> Case Evidence
                </h6>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Unknown Powder:</span>
                    <span className="text-white font-black uppercase tracking-tighter">Found @ Scene</span>
                  </div>
                  <div className="text-[10px] text-slate-500 italic">Test this against your known samples.</div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Sample Prep</label>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => setActiveTool(activeTool === 'scoop' ? null : 'scoop')}
                    className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${activeTool === 'scoop' ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20 scale-105' : 'bg-slate-800 border-lab-border text-slate-400 hover:border-slate-500'}`}
                  >
                    <Pipette className="w-5 h-5 rotate-180" />
                    <span className="text-[10px] font-black uppercase">Scoop</span>
                  </button>
                  <button 
                    onClick={() => setActiveTool(activeTool === 'stir' ? null : 'stir')}
                    className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${activeTool === 'stir' ? 'bg-amber-500 border-amber-400 text-white shadow-lg shadow-amber-500/20 scale-105' : 'bg-slate-800 border-lab-border text-slate-400 hover:border-slate-500'}`}
                  >
                    <RotateCw className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase">Stir</span>
                  </button>
                  <button 
                    onClick={() => setActiveTool(activeTool === 'pen' ? null : 'pen')}
                    className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${activeTool === 'pen' ? 'bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/20 scale-105' : 'bg-slate-800 border-lab-border text-slate-400 hover:border-slate-500'}`}
                  >
                    <Pencil className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase">Pen</span>
                  </button>
                  <button 
                    onClick={() => setActiveTool(activeTool === 'microscope' ? null : 'microscope')}
                    className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${activeTool === 'microscope' ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20 scale-105' : 'bg-slate-800 border-lab-border text-slate-400 hover:border-slate-500'}`}
                  >
                    <Microscope className="w-5 h-5" />
                    <span className="text-[10px] font-black uppercase">Scope</span>
                  </button>
                </div>
                {activeTool === 'scoop' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-3 bg-slate-900 rounded-xl border border-emerald-500/30">
                    <label className="block text-[9px] font-bold text-emerald-500 uppercase mb-2">Substance Loaded</label>
                    <div className="space-y-2">
                      <select 
                        value={selectedPowder}
                        onChange={e => setSelectedPowder(e.target.value as any)}
                        className="w-full bg-slate-800 border border-lab-border rounded-lg p-2 text-xs text-slate-200 outline-none"
                      >
                        <option value="">Choose...</option>
                        {evidencePowder && <option value="Unknown Evidence">Unknown Evidence (Case)</option>}
                        {Object.keys(POWDERS).map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                      {selectedPowder && (
                        <div className="flex items-center gap-2 p-2 bg-slate-800 rounded-lg border border-lab-border">
                          <div className="w-8 h-8 bg-slate-700 rounded-md overflow-hidden border border-lab-border">
                            <img 
                              src={selectedPowder === 'Unknown Evidence' && evidencePowder ? POWDERS[evidencePowder].imageUrl : POWDERS[selectedPowder as PowderType]?.imageUrl} 
                              alt={selectedPowder} 
                              className={`w-full h-full object-cover ${selectedPowder === 'Unknown Evidence' ? 'grayscale' : ''}`}
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <span className="text-[10px] text-slate-400 italic">
                            {selectedPowder === 'Unknown Evidence' && evidencePowder ? 'Unknown substance from crime scene' : POWDERS[selectedPowder as PowderType]?.appearance}
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Reagents & Tests</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['water', 'vinegar', 'iodine', 'ph', 'chromatography'] as const).map(tool => (
                    <button 
                      key={tool}
                      onClick={() => setActiveTool(activeTool === tool ? null : tool)}
                      className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${activeTool === tool ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20 scale-105' : 'bg-slate-800 border-lab-border text-slate-400 hover:border-slate-500'}`}
                    >
                      {tool === 'chromatography' ? (
                        <Layers className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Droplet className={`w-5 h-5 ${tool === 'iodine' ? 'text-amber-800' : tool === 'vinegar' ? 'text-blue-200' : tool === 'ph' ? 'text-pink-400' : 'text-blue-400'}`} />
                      )}
                      <span className="text-[10px] font-black uppercase">{tool === 'ph' ? 'pH Ind.' : tool === 'chromatography' ? 'Chromat.' : tool}</span>
                    </button>
                  ))}
                </div>
                {activeTool === 'chromatography' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 bg-indigo-500/10 rounded-2xl border-2 border-indigo-500/30">
                    <label className="block text-[9px] font-black text-indigo-400 uppercase mb-2">Ink Sample Loaded</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => setSelectedInk('Evidence')}
                        className={`p-2 rounded-xl border-2 text-[9px] font-black uppercase transition-all ${selectedInk === 'Evidence' ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-slate-800 border-lab-border text-slate-400'}`}
                      >
                        Evidence
                      </button>
                      <button 
                        onClick={() => setSelectedInk('Standard')}
                        className={`p-2 rounded-xl border-2 text-[9px] font-black uppercase transition-all ${selectedInk === 'Standard' ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-slate-800 border-lab-border text-slate-400'}`}
                      >
                        Standard
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800 flex gap-2">
                <button 
                  onClick={() => setActiveTool(activeTool === 'eraser' ? null : 'eraser')}
                  className={`flex-1 p-3 rounded-2xl border-2 flex items-center justify-center gap-2 transition-all ${activeTool === 'eraser' ? 'bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-500/20' : 'bg-slate-800 border-lab-border text-slate-400 hover:text-rose-400'}`}
                >
                  <Eraser className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase">Eraser</span>
                </button>
                <button 
                  onClick={clearAll}
                  className="p-3 rounded-2xl border-2 border-slate-800 bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>

          {/* Microscope View */}
          <Card 
            title="Microscope View" 
            drag 
            dragConstraints={benchRef}
            dragElastic={0.1}
            dragMomentum={false}
            whileDrag={{ zIndex: 50, scale: 1.02 }}
            className={activeTool === 'microscope' ? 'ring-2 ring-emerald-500 shadow-emerald-500/20' : ''}
          >
            <div className="aspect-square bg-slate-900 rounded-2xl border-4 border-slate-800 relative overflow-hidden flex items-center justify-center">
              {/* Circular Lens Overlay */}
              <div className="absolute inset-0 border-[20px] border-slate-900 rounded-full z-10 pointer-events-none shadow-[inset_0_0_40px_rgba(0,0,0,0.8)]" />
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-transparent z-10 pointer-events-none" />
              
              {(selectedMicroscopeSpotId !== null || hoveredSpotId !== null) && spots[selectedMicroscopeSpotId ?? hoveredSpotId!].powder ? (
                <motion.div 
                  initial={{ scale: 1.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-full h-full"
                >
                  <img 
                    src={POWDERS[spots[selectedMicroscopeSpotId ?? hoveredSpotId!].powder!].imageUrl} 
                    alt="Microscope View" 
                    className="w-full h-full object-cover grayscale brightness-125 contrast-125"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-6 left-0 right-0 text-center z-20">
                    <span className="px-3 py-1 bg-emerald-600/80 text-white text-[10px] font-bold uppercase rounded-full backdrop-blur-sm">
                      {spots[selectedMicroscopeSpotId ?? hoveredSpotId!].label || 'Active Sample'}
                    </span>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center p-8 space-y-4">
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-700 mx-auto flex items-center justify-center">
                    <Microscope className="w-8 h-8 text-slate-700" />
                  </div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                    {activeTool === 'microscope' ? 'Click a spot to focus' : 'Hover over a sample or use the Scope tool'}
                  </p>
                </div>
              )}
            </div>
            
            {(selectedMicroscopeSpotId !== null || hoveredSpotId !== null) && spots[selectedMicroscopeSpotId ?? hoveredSpotId!].powder && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Magnification</span>
                  <span className="text-[10px] font-bold text-emerald-500">400x</span>
                </div>
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-3/4" />
                </div>
              </motion.div>
            )}

            {selectedMicroscopeSpotId !== null && (
              <div className="mt-4 px-2">
                <button 
                  onClick={() => setSelectedMicroscopeSpotId(null)}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-[10px] font-black uppercase transition-all border border-lab-border"
                >
                  Clear Selection
                </button>
              </div>
            )}
          </Card>
        </div>

        {/* Testing Sheet (The White Paper) */}
        <div className="lg:col-span-3 overflow-x-auto w-full">
          <div 
            className={`bg-slate-50 rounded-3xl p-4 md:p-12 shadow-2xl relative min-h-[300px] md:min-h-[600px] w-full flex flex-col items-center justify-start border-4 md:border-8 border-slate-800 transition-all ${
              activeTool === 'scoop' ? 'cursor-[url(https://img.icons8.com/ios-filled/32/000000/spoon.png),_pointer]' :
              activeTool === 'pen' ? 'cursor-[url(https://img.icons8.com/ios-filled/32/000000/pencil.png),_pointer]' :
              activeTool === 'eraser' ? 'cursor-[url(https://img.icons8.com/ios-filled/32/000000/eraser.png),_pointer]' :
              activeTool === 'stir' ? 'cursor-[url(https://img.icons8.com/ios-filled/32/000000/rotate.png),_pointer]' :
              ['water', 'vinegar', 'iodine', 'ph'].includes(activeTool || '') ? 'cursor-[url(https://img.icons8.com/ios-filled/32/000000/pipette.png),_pointer]' :
              'cursor-default'
            }`}
          >
            {/* Paper Texture/Lines */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
            
            <div className="relative z-10 w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-10 sm:gap-y-16 md:gap-y-20 py-4 md:py-8">
              {spots.map(spot => (
                <div 
                  key={`lab-spot-${spot.id}`}
                  onClick={() => handleSpotClick(spot.id)}
                  onMouseEnter={() => setHoveredSpotId(spot.id)}
                  onMouseLeave={() => setHoveredSpotId(null)}
                  className={`group relative aspect-square w-full max-w-[80px] sm:max-w-[100px] md:max-w-[120px] mx-auto rounded-full border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-crosshair transition-all hover:bg-white/80 ${activeTool ? 'hover:border-emerald-500' : ''}`}
                >
                  {/* Label */}
                  <div className="absolute -top-8 md:-top-10 left-0 right-0 text-center px-2">
                    {editingSpotId === spot.id ? (
                      <input 
                        autoFocus
                        value={spot.label}
                        onChange={e => updateLabel(spot.id, e.target.value)}
                        onBlur={() => setEditingSpotId(null)}
                        onKeyDown={e => e.key === 'Enter' && setEditingSpotId(null)}
                        className="w-full bg-white border-2 border-blue-400 rounded-lg px-2 py-1 text-[10px] font-black text-slate-800 text-center outline-none shadow-lg"
                        placeholder="Type label..."
                      />
                    ) : (
                      <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${spot.label ? 'text-blue-600' : 'text-slate-400'}`}>
                        {spot.label || `Spot ${spot.id + 1}`}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  {getReactionDisplay(spot)}

                  {/* Tool Hover Effect */}
                  {activeTool && !spot.powder && activeTool === 'scoop' && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-8 h-8 bg-emerald-500/20 rounded-full animate-ping" />
                    </div>
                  )}
                  
                  {activeTool === 'pen' && !editingSpotId && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Pencil className="w-4 h-4 text-blue-500 animate-bounce" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Resistance Indicator */}
            {activeTool === 'stir' && hoveredSpotId !== null && spots[hoveredSpotId].powder && 
             (spots[hoveredSpotId].tests.water || spots[hoveredSpotId].tests.vinegar || spots[hoveredSpotId].tests.iodine) && 
             spots[hoveredSpotId].mixProgress > 0 && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="absolute top-4 right-4 bg-slate-900/90 p-3 rounded-lg border border-amber-500/30 backdrop-blur-sm z-30 shadow-2xl"
              >
                <div className="flex items-center gap-2 text-amber-500 mb-2">
                  <RotateCw className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Mixing Resistance</span>
                </div>
                <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${POWDERS[spots[hoveredSpotId].powder!].mixability * 20}%` }}
                    className="h-full bg-amber-500" 
                  />
                </div>
                <p className="text-[9px] text-slate-400 mt-2 italic">
                  {POWDERS[spots[hoveredSpotId].powder!].mixability >= 5 ? 'Extreme Resistance (Non-Newtonian)' : 
                   POWDERS[spots[hoveredSpotId].powder!].mixability >= 4 ? 'High Viscosity' : 
                   POWDERS[spots[hoveredSpotId].powder!].mixability >= 3 ? 'Medium Resistance' : 'Low Resistance'}
                </p>
              </motion.div>
            )}

            {/* Chromatography Measurement Tool */}
            {hoveredSpotId !== null && (spots[hoveredSpotId].powder || spots[hoveredSpotId].label.includes('Ink')) && spots[hoveredSpotId].tests.chromatography && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="absolute top-4 right-4 w-56 bg-slate-900 border border-indigo-500/30 rounded-2xl p-4 shadow-2xl z-40"
              >
                {(() => {
                  const isInkEvidence = spots[hoveredSpotId].label === 'Ink Evidence';
                  const targetRf = isInkEvidence ? (evidenceInkRf || 0.34) : (spots[hoveredSpotId].powder ? POWDERS[spots[hoveredSpotId].powder!].rf : 0.5);
                  
                  return (
                    <>
                      <div className="flex items-center gap-2 mb-4">
                        <Layers className="w-4 h-4 text-emerald-400" />
                        <span className="text-[10px] font-bold text-white uppercase tracking-widest">
                          {isInkEvidence ? 'Evidence Ink Analysis' : 'Chromatography Analysis'}
                        </span>
                      </div>
                      
                      <div className="bg-white rounded-lg p-4 flex justify-center h-48 relative border-2 border-slate-700 mb-4 overflow-hidden">
                        {/* Ruler */}
                        <div className="absolute left-2 top-4 bottom-4 w-8 flex flex-col justify-between items-end border-r border-slate-300 pr-1">
                          {[...Array(11)].map((_, i) => (
                            <div key={i} className="flex items-center gap-1">
                              <span className="text-[7px] font-mono text-slate-500">{10 - i}</span>
                              <div className="w-1.5 h-[1px] bg-slate-300" />
                            </div>
                          ))}
                          
                          {/* Markers */}
                          <div className="absolute right-0 top-0 bottom-0 w-2">
                            <div className="absolute right-[-1px] w-3 h-0.5 bg-blue-500" style={{ bottom: '100%' }} />
                            <div className="absolute right-[-1px] w-3 h-0.5 bg-purple-600" style={{ bottom: `${targetRf * 100}%` }} />
                          </div>
                        </div>

                        <div className="w-10 bg-slate-50 shadow-inner relative overflow-hidden border-x border-slate-200">
                          <div className="absolute bottom-0 left-0 right-0 bg-blue-100/30 h-full" />
                          <div 
                            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-purple-600 rounded-full blur-[2px]"
                            style={{ bottom: `${targetRf * 100}%` }}
                          />
                          <div 
                            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 bg-gradient-to-t from-purple-100 to-purple-600/30 rounded-full"
                            style={{ height: `${targetRf * 100}%` }}
                          />
                        </div>

                        <div className="absolute right-2 top-1/2 -translate-y-1/2 space-y-4">
                          <div className="text-right">
                            <div className="text-[7px] font-bold text-blue-500 uppercase">Solvent</div>
                            <div className="text-[9px] font-mono font-bold text-slate-800">10.0cm</div>
                          </div>
                          <div className="text-right">
                            <div className="text-[7px] font-bold text-purple-600 uppercase">Solute</div>
                            <div className="text-[9px] font-mono font-bold text-slate-800">{(targetRf * 10).toFixed(1)}cm</div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[9px] font-bold text-slate-500 uppercase">Record Rf Value</label>
                        <div className="flex gap-2">
                          <input 
                            type="number" 
                            step="0.1"
                            placeholder="0.0"
                            value={spots[hoveredSpotId].userRf || ''}
                            onChange={(e) => handleRfChange(hoveredSpotId, e.target.value)}
                            className="flex-1 bg-slate-800 border border-lab-border rounded-lg p-2 text-xs text-white outline-none focus:border-emerald-500"
                          />
                          {spots[hoveredSpotId].userRf && (
                            <div className={`flex items-center justify-center p-2 rounded-lg ${Math.abs(parseFloat(spots[hoveredSpotId].userRf!) - targetRf) < 0.05 ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'}`}>
                              {Math.abs(parseFloat(spots[hoveredSpotId].userRf!) - targetRf) < 0.05 ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            )}

            <div className="absolute bottom-4 md:bottom-6 left-4 md:left-8 right-4 md:right-8 flex flex-col md:flex-row justify-between items-center md:items-end gap-4">
              <div className="space-y-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3">
                  <h3 className="text-slate-800 font-bold text-lg md:text-xl font-mono uppercase tracking-tighter">Forensic Testing Sheet</h3>
                  <button 
                    onClick={() => setShowLearnModal(true)}
                    className="flex items-center gap-2 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-[10px] font-bold uppercase tracking-widest transition-all shadow-lg"
                  >
                    <BookOpen className="w-3 h-3" />
                    Learn Properties
                  </button>
                </div>
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Property of Forensic Academy Lab</p>
              </div>
              <div className="text-center md:text-right flex items-center gap-4">
                {activeTool === 'chromatography' && (
                  <button 
                    onClick={() => setShowRuler(!showRuler)}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${showRuler ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 border border-lab-border'}`}
                  >
                    <Search className="w-3 h-3" />
                    {showRuler ? 'Hide Ruler' : 'Use Ruler'}
                  </button>
                )}
                <div>
                  <div className="text-slate-400 text-[9px] font-bold uppercase mb-1">Active Tool</div>
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${activeTool ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-500'}`}>
                    {activeTool || 'No Tool Selected'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Learn Properties Modal */}
      <AnimatePresence>
        {showLearnModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-lab-border rounded-3xl w-full max-w-4xl max-h-[80vh] overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-lab-border flex justify-between items-center bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="bg-indigo-600 p-2 rounded-lg">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white uppercase tracking-tight">Substance Property Guide</h3>
                    <p className="text-xs text-slate-400">Reference for forensic chemical analysis</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowLearnModal(false)}
                  className="p-2 hover:bg-slate-700 rounded-full text-slate-400 transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.values(POWDERS).map((powder) => (
                    <div key={powder.name} className="bg-slate-800/50 border border-lab-border rounded-2xl p-4 hover:border-indigo-500/50 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-indigo-400 font-bold uppercase tracking-widest text-sm">{powder.name}</h4>
                        <div className="px-2 py-0.5 bg-slate-700 rounded text-[10px] text-slate-300 font-mono">pH: {powder.ph}</div>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Physical Appearance</span>
                          <p className="text-xs text-slate-300 italic">"{powder.appearance}"</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-slate-900/50 p-2 rounded-lg">
                            <span className="text-[9px] font-bold text-blue-400 uppercase block mb-1">Water</span>
                            <p className="text-[11px] text-slate-400 leading-tight">{powder.water}</p>
                          </div>
                          <div className="bg-slate-900/50 p-2 rounded-lg">
                            <span className="text-[9px] font-bold text-purple-400 uppercase block mb-1">Vinegar</span>
                            <p className="text-[11px] text-slate-400 leading-tight">{powder.vinegar}</p>
                          </div>
                          <div className="bg-slate-900/50 p-2 rounded-lg">
                            <span className="text-[9px] font-bold text-amber-500 uppercase block mb-1">Iodine</span>
                            <p className="text-[11px] text-slate-400 leading-tight">{powder.iodine}</p>
                          </div>
                          <div className="bg-slate-900/50 p-2 rounded-lg">
                            <span className="text-[9px] font-bold text-emerald-400 uppercase block mb-1">Viscosity</span>
                            <p className="text-[11px] text-slate-400 leading-tight">
                              {powder.mixability >= 5 ? 'Extremely high (Non-Newtonian)' : 
                               powder.mixability >= 4 ? 'High resistance' : 
                               powder.mixability >= 3 ? 'Medium resistance' : 'Low resistance'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-800/50 border-t border-lab-border text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                  Use these properties to identify unknown substances in the field
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FingerprintSimulation() {
  const [match, setMatch] = useState<number | null>(null);
  const crimeSceneFP: FingerprintPattern = 'Ulnar Loop';
  const suspects: FingerprintPattern[] = ['Plain Arch', 'Ulnar Loop', 'Plain Whorl'];

  return (
    <Card title="Fingerprint Matcher" icon={Fingerprint}>
      <div className="space-y-8">
        <div className="flex flex-col items-center gap-6">
          <div className="p-6 bg-emerald-500/10 border-2 border-emerald-500/30 rounded-3xl relative">
            <div className="w-32 h-32 bg-slate-900 rounded-2xl flex items-center justify-center p-6 border-2 border-slate-800">
              <FingerprintIcon pattern={crimeSceneFP} className="text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]" />
            </div>
            <div className="absolute -top-3 -right-3 bg-emerald-500 text-white p-2 rounded-full shadow-lg">
              <Search className="w-4 h-4" />
            </div>
            <p className="text-center text-[10px] font-black mt-3 uppercase text-emerald-400 tracking-widest">Evidence Print</p>
          </div>
          <p className="text-sm text-slate-400 font-medium text-center max-w-xs">Can you find the matching fingerprint among the suspects?</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {suspects.map((type, idx) => (
            <button 
              key={`fp-suspect-${idx}`}
              onClick={() => setMatch(idx)}
              className={`p-5 rounded-3xl border-2 transition-all flex flex-col items-center gap-4 group ${match === idx ? (type === crimeSceneFP ? 'border-emerald-500 bg-emerald-500/10' : 'border-rose-500 bg-rose-500/10') : 'border-slate-800 bg-slate-800/30 hover:border-slate-600'}`}
            >
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center p-4 transition-colors ${match === idx ? (type === crimeSceneFP ? 'bg-emerald-500/20' : 'bg-rose-500/20') : 'bg-slate-900 group-hover:bg-slate-800'}`}>
                <FingerprintIcon pattern={type} className={`w-full h-full ${type.includes('Loop') ? 'text-blue-400' : type.includes('Arch') ? 'text-amber-400' : 'text-purple-400'}`} />
              </div>
              <div className="text-center">
                <span className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Suspect {idx + 1}</span>
                {match === idx && (
                  <motion.span 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`text-[11px] font-black uppercase tracking-tighter ${type === crimeSceneFP ? 'text-emerald-400' : 'text-rose-400'}`}
                  >
                    {type === crimeSceneFP ? 'MATCH!' : 'NO MATCH'}
                  </motion.span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}

function ChromatographySimulation() {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rfValue, setRfValue] = useState<string>('');
  const [feedback, setFeedback] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const [showRuler, setShowRuler] = useState(false);

  const startTest = () => {
    setIsRunning(true);
    setProgress(0);
    setRfValue('');
    setFeedback(null);
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsRunning(false);
          return 100;
        }
        return p + 2;
      });
    }, 50);
  };

  const checkRf = () => {
    const val = parseFloat(rfValue);
    if (isNaN(val)) return;
    if (Math.abs(val - 0.6) < 0.05) {
      setFeedback({ text: "Correct! The solute traveled 6cm and the solvent traveled 10cm, so Rf = 0.6", type: 'success' });
    } else {
      setFeedback({ text: "Try again. Measure the distance from the baseline to the top of the ink spot divided by the total distance the water traveled.", type: 'error' });
    }
  };

  return (
    <Card title="Chromatography Lab" icon={Layers}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <p className="text-sm text-slate-400 font-medium">Run the chromatography test and calculate the Rf value. The solvent (water) travels to the top line (10cm mark).</p>
          <div className="flex gap-3">
            <Button className="flex-1" onClick={startTest} disabled={isRunning}>
              {isRunning ? 'Processing...' : 'Start Test'}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowRuler(!showRuler)}
              className={showRuler ? 'bg-indigo-500 border-indigo-400 text-white' : ''}
            >
              <Search className="w-4 h-4 mr-2" />
              {showRuler ? 'Hide Ruler' : 'Use Ruler'}
            </Button>
          </div>
          
          <div className="pt-6 border-t border-slate-800 space-y-4">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Calculate Rf Value</label>
            <div className="flex gap-2">
              <input 
                type="number" 
                step="0.1"
                value={rfValue}
                onChange={e => setRfValue(e.target.value)}
                placeholder="e.g. 0.5"
                className="flex-1 bg-slate-900 border-2 border-slate-800 rounded-2xl p-4 text-sm font-bold text-white focus:border-emerald-500 outline-none transition-colors"
              />
              <Button onClick={checkRf}>Check</Button>
            </div>
            {feedback && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl text-[11px] font-bold ${feedback.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-2 border-emerald-500/30' : 'bg-rose-500/10 text-rose-400 border-2 border-rose-500/30'}`}
              >
                {feedback.text}
              </motion.div>
            )}
          </div>
        </div>

        <div className="bg-slate-50 rounded-3xl p-8 flex justify-center h-72 relative border-8 border-slate-800 shadow-2xl overflow-hidden">
          {/* Ruler */}
          <AnimatePresence>
            {showRuler && (
              <motion.div 
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50, opacity: 0 }}
                className="absolute left-4 top-8 bottom-8 w-14 flex flex-col justify-between items-end border-r-2 border-slate-300 pr-3 z-10 bg-white/80 backdrop-blur-sm rounded-l-lg"
              >
                {[...Array(11)].map((_, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-[10px] font-black font-mono text-slate-600">{10 - i}</span>
                    <div className="w-3 h-[2px] bg-slate-400" />
                  </div>
                ))}
                
                {/* Measurement Markers */}
                <div className="absolute right-0 top-0 bottom-0 w-4 pointer-events-none">
                  {/* Solvent Marker */}
                  <motion.div 
                    className="absolute right-[-2px] w-6 h-1.5 bg-blue-500 rounded-full shadow-lg z-20"
                    style={{ bottom: `${progress}%` }}
                  >
                    <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 bg-blue-500 text-white text-[8px] px-2 py-0.5 rounded-full font-black whitespace-nowrap shadow-lg">
                      SOLVENT: {(progress / 10).toFixed(1)}cm
                    </div>
                  </motion.div>
                  
                  {/* Ink Marker */}
                  <motion.div 
                    className="absolute right-[-2px] w-6 h-1 bg-purple-600 rounded-full shadow-sm z-20"
                    style={{ bottom: `${progress * 0.6}%` }}
                  >
                    <div className="absolute right-full mr-1 top-1/2 -translate-y-1/2 bg-purple-600 text-white text-[7px] px-1 rounded font-bold whitespace-nowrap">
                      INK: {(progress * 0.6 / 10).toFixed(1)}cm
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Solvent Line */}
          <div className="absolute top-8 left-0 right-0 border-t-2 border-blue-200 border-dashed"></div>
          <span className="absolute top-6 right-2 text-[8px] text-blue-400 font-bold uppercase">Solvent Front (10cm)</span>
          
          {/* Baseline */}
          <div className="absolute bottom-8 left-0 right-0 border-t-2 border-slate-300 border-dashed"></div>
          <span className="absolute bottom-6 right-2 text-[8px] text-slate-400 font-bold uppercase">Baseline (0cm)</span>

          {/* Paper Strip */}
          <div className="w-16 bg-slate-50 shadow-inner relative overflow-hidden border-x border-slate-200">
            {/* Water rising */}
            <motion.div 
              className="absolute bottom-8 left-0 right-0 bg-blue-100/50"
              style={{ height: `${progress}%` }}
            />
            {/* Ink spot */}
            <motion.div 
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-4 h-4 bg-purple-600 rounded-full blur-sm"
              animate={{ 
                bottom: isRunning || progress > 0 ? `${progress * 0.6 + 8}%` : '8%',
                opacity: progress > 0 ? 0.8 : 1
              }}
            />
            {/* Ink trail */}
            <motion.div 
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-2 bg-gradient-to-t from-purple-200 to-purple-600/40 rounded-full"
              style={{ height: `${progress * 0.6}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}

