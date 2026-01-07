
import React, { useState, useEffect, useMemo } from 'react';
import { CATEGORIES, ONBOARDING_QUESTIONS, DAILY_CHECKIN_QUESTIONS } from './constants';
import { UserProfile, Category, StressLevel, DailyLog } from './types';
import { getCalmingMessage, getRecommendations } from './geminiService';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';
import { 
  Smile, Activity, Calendar, User, ChevronRight, 
  Moon, Battery, Zap, Heart, Brain, Info, Sparkles, CheckCircle2,
  Play, BookOpen, Quote, Tv, Music
} from 'lucide-react';

// --- Sub-components ---

const Card: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className }) => (
  <div className={`glass-card p-6 rounded-3xl shadow-sm ${className}`}>
    {children}
  </div>
);

const ProgressBar: React.FC<{ current: number, total: number }> = ({ current, total }) => (
  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mb-6">
    <div 
      className="bg-indigo-500 h-full transition-all duration-500 ease-out" 
      style={{ width: `${(current / total) * 100}%` }}
    />
  </div>
);

// --- Main App Component ---

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('mindguard_user');
    return saved ? JSON.parse(saved) : {
      name: '',
      category: 'Other',
      onboardingAnswers: {},
      dailyLogs: [],
      onboarded: false
    };
  });

  const [step, setStep] = useState<'category' | 'onboarding' | 'daily' | 'dashboard'>('category');
  const [onboardingIndex, setOnboardingIndex] = useState(0);
  const [dailyIndex, setDailyIndex] = useState(0);
  const [dailyAnswers, setDailyAnswers] = useState<Record<string, number>>({});
  const [aiMessage, setAiMessage] = useState<string>('');
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('mindguard_user', JSON.stringify(user));
  }, [user]);

  // Derive Step on Mount
  useEffect(() => {
    if (user.onboarded) {
      const today = new Date().toLocaleDateString();
      const hasCheckedInToday = user.dailyLogs.some(log => log.date === today);
      if (!hasCheckedInToday) {
        setStep('daily');
      } else {
        setStep('dashboard');
        fetchAIGuidance();
      }
    }
  }, []);

  const calculateScore = (answers: Record<string, number>, count: number) => {
    const sum = Object.values(answers).reduce((a, b) => a + b, 0);
    const max = count * 10;
    return Math.round((sum / max) * 100);
  };

  const getStressClassification = (score: number): StressLevel => {
    if (score <= 30) return StressLevel.Low;
    if (score <= 60) return StressLevel.Moderate;
    return StressLevel.High;
  };

  const fetchAIGuidance = async () => {
    setIsLoading(true);
    const lastLog = user.dailyLogs[user.dailyLogs.length - 1];
    if (lastLog) {
      const level = getStressClassification(lastLog.score);
      const [msg, recs] = await Promise.all([
        getCalmingMessage(level, lastLog.mood, user.category),
        getRecommendations(level, user.category)
      ]);
      setAiMessage(msg || '');
      setRecommendations(recs || []);
    }
    setIsLoading(false);
  };

  // Handlers
  const handleCategorySelect = (cat: Category) => {
    setUser(prev => ({ ...prev, category: cat }));
    setStep('onboarding');
  };

  const handleOnboardingAnswer = (weight: number) => {
    const questionId = ONBOARDING_QUESTIONS[onboardingIndex].id;
    const newAnswers = { ...user.onboardingAnswers, [questionId]: weight };
    
    if (onboardingIndex < ONBOARDING_QUESTIONS.length - 1) {
      setUser(prev => ({ ...prev, onboardingAnswers: newAnswers }));
      setOnboardingIndex(prev => prev + 1);
    } else {
      const score = calculateScore(newAnswers, ONBOARDING_QUESTIONS.length);
      const newLog: DailyLog = {
        date: new Date().toLocaleDateString(),
        score,
        mood: 'Balanced',
        trigger: 'Initial Assessment'
      };
      setUser(prev => ({ 
        ...prev, 
        onboardingAnswers: newAnswers, 
        onboarded: true, 
        dailyLogs: [newLog] 
      }));
      setStep('dashboard');
      fetchAIGuidance();
    }
  };

  const handleDailyAnswer = (weight: number) => {
    const questionId = DAILY_CHECKIN_QUESTIONS[dailyIndex].id;
    const newDailyAnswers = { ...dailyAnswers, [questionId]: weight };
    setDailyAnswers(newDailyAnswers);

    if (dailyIndex < DAILY_CHECKIN_QUESTIONS.length - 1) {
      setDailyIndex(prev => prev + 1);
    } else {
      const dailyScore = calculateScore(newDailyAnswers, DAILY_CHECKIN_QUESTIONS.length);
      const today = new Date().toLocaleDateString();
      
      // Map weight back to label for mood/trigger strings
      const moodLabel = DAILY_CHECKIN_QUESTIONS[1].options.find(o => o.weight === newDailyAnswers['daily_mood'])?.label || 'Neutral';
      const triggerLabel = DAILY_CHECKIN_QUESTIONS[3].options.find(o => o.weight === newDailyAnswers['daily_trigger'])?.label || 'None';

      const newLog: DailyLog = {
        date: today,
        score: dailyScore,
        mood: moodLabel,
        trigger: triggerLabel
      };

      setUser(prev => ({
        ...prev,
        dailyLogs: [...prev.dailyLogs, newLog]
      }));
      setStep('dashboard');
      fetchAIGuidance();
    }
  };

  // Stress Stats
  const currentLog = user.dailyLogs[user.dailyLogs.length - 1];
  const currentStressLevel = currentLog ? getStressClassification(currentLog.score) : StressLevel.Low;

  const chartData = useMemo(() => {
    return user.dailyLogs.slice(-7).map(log => ({
      date: log.date,
      score: log.score
    }));
  }, [user.dailyLogs]);

  const trendDirection = useMemo(() => {
    if (user.dailyLogs.length < 2) return 'Stable';
    const last = user.dailyLogs[user.dailyLogs.length - 1].score;
    const prev = user.dailyLogs[user.dailyLogs.length - 2].score;
    if (last > prev + 5) return 'Increasing';
    if (last < prev - 5) return 'Decreasing';
    return 'Stable';
  }, [user.dailyLogs]);

  // Rendering logic
  if (step === 'category') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <Card className="max-w-md w-full animate-in fade-in zoom-in duration-500">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-indigo-100 p-2 rounded-xl text-indigo-600">
              <Brain size={28} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">MindGuard</h1>
          </div>
          <h2 className="text-xl font-semibold mb-2 text-gray-700">Welcome to your safe space</h2>
          <p className="text-gray-500 mb-8 text-sm">To personalize your journey, tell us which category best describes you.</p>
          
          <div className="grid grid-cols-1 gap-3">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className="w-full text-left p-4 rounded-2xl border border-gray-100 hover:border-indigo-300 hover:bg-indigo-50 transition-all flex justify-between items-center group"
              >
                <span className="text-gray-700 font-medium">{cat}</span>
                <ChevronRight size={18} className="text-gray-300 group-hover:text-indigo-400" />
              </button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (step === 'onboarding') {
    const q = ONBOARDING_QUESTIONS[onboardingIndex];
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-indigo-50">
        <Card className="max-w-xl w-full">
          <div className="mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">Initial Assessment</span>
            <ProgressBar current={onboardingIndex + 1} total={ONBOARDING_QUESTIONS.length} />
          </div>
          <h2 className="text-2xl font-bold mb-8 text-gray-800 leading-snug">{q.question}</h2>
          <div className="space-y-4">
            {q.options.map(opt => (
              <button
                key={opt.label}
                onClick={() => handleOnboardingAnswer(opt.weight)}
                className="w-full p-5 text-left rounded-2xl bg-white border border-gray-100 hover:border-indigo-400 hover:shadow-md transition-all text-gray-700 font-medium"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  if (step === 'daily') {
    const q = DAILY_CHECKIN_QUESTIONS[dailyIndex];
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-rose-50">
        <Card className="max-w-xl w-full">
          <div className="mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-500 flex items-center gap-2">
              <Calendar size={14} /> Daily Check-in
            </span>
            <ProgressBar current={dailyIndex + 1} total={DAILY_CHECKIN_QUESTIONS.length} />
          </div>
          <h2 className="text-2xl font-bold mb-8 text-gray-800">{q.question}</h2>
          <div className="space-y-4">
            {q.options.map(opt => (
              <button
                key={opt.label}
                onClick={() => handleDailyAnswer(opt.weight)}
                className="w-full p-5 text-left rounded-2xl bg-white border border-gray-100 hover:border-rose-400 hover:shadow-md transition-all text-gray-700 font-medium"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 glass-card px-6 py-4 flex justify-between items-center border-b border-gray-100 mb-6">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 text-white p-2 rounded-xl">
            <Brain size={20} />
          </div>
          <span className="font-bold text-xl text-gray-800">MindGuard</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-gray-400 font-medium">Hello,</p>
            <p className="text-sm font-bold text-gray-700">{user.category}</p>
          </div>
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600">
            <User size={20} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Stats & AI */}
        <div className="lg:col-span-8 space-y-6">
          {/* AI Calming Card */}
          <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl">
            <Sparkles className="absolute top-4 right-4 text-indigo-300 opacity-50" size={40} />
            <h3 className="text-indigo-200 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <Brain size={16} /> AI Companion
            </h3>
            {isLoading ? (
              <div className="animate-pulse space-y-2">
                <div className="h-4 bg-indigo-500/50 rounded w-3/4"></div>
                <div className="h-4 bg-indigo-500/50 rounded w-1/2"></div>
              </div>
            ) : (
              <p className="text-xl md:text-2xl font-medium leading-relaxed italic">
                "{aiMessage || 'Take a deep breath. You are doing great.'}"
              </p>
            )}
            <div className="mt-6 flex gap-3">
              <span className="bg-white/10 px-4 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm">
                Status: {currentStressLevel} Stress
              </span>
              <span className="bg-white/10 px-4 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm">
                Trend: {trendDirection}
              </span>
            </div>
          </div>

          {/* Stress Chart */}
          <Card>
            <div className="flex justify-between items-end mb-8">
              <div>
                <h3 className="text-gray-500 text-sm font-medium mb-1 flex items-center gap-2">
                  <Activity size={16} className="text-indigo-500" /> Stress Trend
                </h3>
                <p className="text-2xl font-bold text-gray-800">Mental Landscape</p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${trendDirection === 'Increasing' ? 'text-rose-500' : 'text-emerald-500'}`}>
                  {trendDirection}
                </p>
                <p className="text-xs text-gray-400">Past 7 Days</p>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" hide />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    itemStyle={{ color: '#6366f1', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Coping Actions */}
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4 px-2">Personalized Coping Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex items-center gap-4 group">
                <div className="bg-rose-100 text-rose-600 p-3 rounded-xl group-hover:bg-rose-600 group-hover:text-white transition-colors">
                  <Zap size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Box Breathing</h4>
                  <p className="text-xs text-gray-500">3-minute rhythm control</p>
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex items-center gap-4 group">
                <div className="bg-teal-100 text-teal-600 p-3 rounded-xl group-hover:bg-teal-600 group-hover:text-white transition-colors">
                  <Moon size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Mindful Walk</h4>
                  <p className="text-xs text-gray-500">Connect with grounding</p>
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex items-center gap-4 group">
                <div className="bg-amber-100 text-amber-600 p-3 rounded-xl group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <Music size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Humor Break</h4>
                  <p className="text-xs text-gray-500">Watch a 5-min comedy clip</p>
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex items-center gap-4 group">
                <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <Heart size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">Journal Prompt</h4>
                  <p className="text-xs text-gray-500">"What went right today?"</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Profile & Recommendations */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="bg-white border-none shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Your Profile</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Category</span>
                <span className="text-sm font-bold text-indigo-600">{user.category}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Stress Level</span>
                <span className={`text-sm font-bold px-2 py-0.5 rounded-full ${
                  currentStressLevel === 'High' ? 'bg-rose-100 text-rose-600' :
                  currentStressLevel === 'Moderate' ? 'bg-amber-100 text-amber-600' :
                  'bg-emerald-100 text-emerald-600'
                }`}>
                  {currentStressLevel}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Main Mood</span>
                <span className="text-sm font-bold text-gray-700">{currentLog?.mood || 'Neutral'}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-500">Top Trigger</span>
                <span className="text-sm font-bold text-gray-700">{currentLog?.trigger || 'None'}</span>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-500" /> Recommended For You
            </h3>
            {isLoading ? (
              [1,2,3].map(i => (
                <div key={i} className="animate-pulse bg-white p-4 rounded-2xl h-24"></div>
              ))
            ) : (
              recommendations.map((rec, idx) => (
                <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex gap-4 items-start group">
                  <div className="bg-slate-50 p-2.5 rounded-xl text-indigo-500">
                    {rec.type.includes('Video') ? <Tv size={20} /> : 
                     rec.type.includes('Short') ? <Play size={20} /> : 
                     rec.type.includes('Quote') ? <Quote size={20} /> : <BookOpen size={20} />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">{rec.type}</h4>
                    <p className="text-sm font-bold text-gray-800 line-clamp-1">{rec.title}</p>
                    <p className="text-xs text-gray-400 mt-1 line-clamp-2">{rec.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex gap-3 items-start">
            <Info size={20} className="text-indigo-600 shrink-0" />
            <p className="text-[10px] text-indigo-700 leading-relaxed font-medium">
              MindGuard is a supportive digital companion, not a medical authority. 
              If you are in crisis, please contact professional mental health services immediately.
            </p>
          </div>
        </div>
      </main>

      {/* Floating Action Button for Daily Check-in */}
      {step === 'dashboard' && (
        <button 
          onClick={() => { setDailyIndex(0); setStep('daily'); }}
          className="fixed bottom-6 right-6 bg-indigo-600 text-white px-6 py-3 rounded-full shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2 font-bold z-20 group"
        >
          <Calendar size={18} />
          <span>Daily Check-in</span>
          <div className="w-2 h-2 bg-white rounded-full absolute -top-1 -right-1 animate-ping"></div>
        </button>
      )}
    </div>
  );
};

export default App;
