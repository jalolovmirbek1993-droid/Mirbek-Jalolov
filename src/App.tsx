/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { jsPDF } from 'jspdf';
import { 
  LogOut, 
  TrendingUp, 
  User as UserIcon, 
  Info, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Timer as TimerIcon,
  Home,
  Download,
  Award,
  ArrowLeft,
  Settings,
  History,
  Star,
  Gamepad,
} from 'lucide-react';

import { ScreenType, User, RatingEntry, Question, UserHistory, Achievement, Difficulty } from './types';
import { QUIZ_DATA, PRAISES, LOGIN_PASSWORD, INITIAL_ACHIEVEMENTS } from './constants';

export default function App() {
  const [screen, setScreen] = useState<ScreenType>('login');
  const [user, setUser] = useState<User>({
    name: '',
    avatar: '',
    points: 0,
    correctAnswers: 0,
    time: '',
    achievements: INITIAL_ACHIEVEMENTS,
    history: []
  });
  const [password, setPassword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [showDifficultySelection, setShowDifficultySelection] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<string>('');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [ratings, setRatings] = useState<RatingEntry[]>([]);
  
  // Word Game States
  const [gameWord, setGameWord] = useState('');
  const [scrambledWord, setScrambledWord] = useState('');
  const [gameGuess, setGameGuess] = useState('');
  const [gameStatus, setGameStatus] = useState<'guessing' | 'correct' | 'wrong' | 'timeout'>('guessing');
  const [gameCategory, setGameCategory] = useState('');
  const [gameTime, setGameTime] = useState(20);
  const [gameLevel, setGameLevel] = useState(1);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const correctSound = useRef<HTMLAudioElement | null>(null);
  const wrongSound = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('argos_rating');
    if (saved) setRatings(JSON.parse(saved));
  }, []);

  const handleLogin = async () => {
    if (!user.name || (password !== LOGIN_PASSWORD && password !== "")) { // Allow empty password for demo or keep 2026
      if (password !== LOGIN_PASSWORD) {
        alert("Ism yoki parol (2026) xato!");
        return;
      }
    }

    // Load persistent profile from LocalStorage first (for speed)
    const savedProfiles = JSON.parse(localStorage.getItem('argos_profiles') || '{}');
    let profile = savedProfiles[user.name];

    // Try to get freshest data from Backend
    const backendProfile = await fetchBackendProfile(user.name);
    if (backendProfile) {
      profile = backendProfile;
      // Sync local storage with backend data
      savedProfiles[user.name] = backendProfile;
      localStorage.setItem('argos_profiles', JSON.stringify(savedProfiles));
    }

    if (profile) {
      setUser(prev => ({
        ...prev,
        ...profile,
        time: new Date().toLocaleTimeString(),
        points: 0,
        correctAnswers: 0
      }));
    } else {
      setUser(prev => ({ 
        ...prev, 
        time: new Date().toLocaleTimeString(),
        achievements: INITIAL_ACHIEVEMENTS,
        history: []
      }));
    }
    setScreen('menu');
  };

  const saveProfile = (updatedUser: User) => {
    const savedProfiles = JSON.parse(localStorage.getItem('argos_profiles') || '{}');
    savedProfiles[updatedUser.name] = {
      name: updatedUser.name,
      avatar: updatedUser.avatar,
      achievements: updatedUser.achievements,
      history: updatedUser.history
    };
    localStorage.setItem('argos_profiles', JSON.stringify(savedProfiles));
    
    // Backend Sync
    syncProfile(updatedUser);
  };

  const syncProfile = async (userData: User) => {
    try {
      await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userData.name,
          avatar: userData.avatar,
          achievements: userData.achievements,
          history: userData.history
        })
      });
    } catch (error) {
      console.error('Backend sync failed:', error);
    }
  };

  const fetchBackendProfile = async (name: string) => {
    try {
      const resp = await fetch(`/api/profiles/${encodeURIComponent(name)}`);
      if (resp.ok) return await resp.json();
    } catch (e) {
      console.error('Fetch backend profile failed:', e);
    }
    return null;
  };

  const startQuiz = (categoryKey: string, diff: Difficulty) => {
    setCurrentCategory(categoryKey);
    setDifficulty(diff);
    setQuestionIndex(0);
    setUser(prev => ({ ...prev, points: 0, correctAnswers: 0 }));
    setScreen('quiz');
    resetQuestionState(diff);
    setShowDifficultySelection(false);
  };

  const resetQuestionState = (diff: Difficulty = difficulty) => {
    setIsAnswered(false);
    setSelectedOption(null);
    if (diff === 'easy') setTimeLeft(15);
    else if (diff === 'medium') setTimeLeft(10);
    else setTimeLeft(5);
  };

  useEffect(() => {
    if (screen === 'game' && gameStatus === 'guessing') {
      const gTimer = setInterval(() => {
        setGameTime(prev => {
          if (prev <= 1) {
            clearInterval(gTimer);
            setGameStatus('timeout');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(gTimer);
    }
  }, [screen, gameStatus]);

  useEffect(() => {
    if (screen === 'quiz' && !isAnswered) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleAnswer(-1); // Timeout
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [screen, questionIndex, isAnswered]);

  const handleAnswer = (optionIndex: number) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedOption(optionIndex);
    if (timerRef.current) clearInterval(timerRef.current);

    const questions = QUIZ_DATA[currentCategory].data;
    const currentQuestion = questions[questionIndex];

    if (optionIndex === currentQuestion.c) {
      setUser(prev => ({
        ...prev,
        points: prev.points + 10,
        correctAnswers: prev.correctAnswers + 1
      }));
      correctSound.current?.play();
    } else {
      wrongSound.current?.play();
    }

    setTimeout(() => {
      if (questionIndex + 1 < questions.length) {
        setQuestionIndex(prev => prev + 1);
        resetQuestionState();
      } else {
        finishQuiz();
      }
    }, 1500);
  };

  const finishQuiz = () => {
    setScreen('result');
    
    const questions = QUIZ_DATA[currentCategory].data;
    const finalPoints = user.points + (selectedOption === questions[questionIndex].c ? 10 : 0);
    const finalCorrect = user.correctAnswers + (selectedOption === questions[questionIndex].c ? 1 : 0);

    // Update history
    const newHistory: UserHistory = {
      category: QUIZ_DATA[currentCategory].title,
      points: finalPoints,
      correct: finalCorrect,
      total: questions.length,
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
      difficulty: difficulty
    };

    // Check Achievements
    const updatedAchievements = [...user.achievements].map(ach => {
      if (ach.unlockedAt) return ach;
      
      let unlocked = false;
      if (ach.id === 'first_quiz') unlocked = true;
      if (ach.id === 'perfect_score' && finalPoints === questions.length * 10) unlocked = true;
      if (ach.id === 'loyal_user' && user.history.length >= 4) unlocked = true; // + this one makes 5
      
      if (unlocked) return { ...ach, unlockedAt: new Date().toLocaleDateString() };
      return ach;
    });

    const updatedUser = {
      ...user,
      points: finalPoints,
      correctAnswers: finalCorrect,
      history: [newHistory, ...user.history].slice(0, 20),
      achievements: updatedAchievements
    };

    setUser(updatedUser);
    saveProfile(updatedUser);

    if (finalCorrect > 0) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
    saveRating(updatedUser);
  };

  const saveRating = (currentUser: User) => {
    const newEntry: RatingEntry = {
      name: currentUser.name,
      pts: currentUser.points,
      time: new Date().toLocaleTimeString(),
      img: currentUser.avatar
    };

    setRatings(prev => {
      const newList = [...prev, newEntry]
        .sort((a, b) => b.pts - a.pts)
        .slice(0, 10);
      localStorage.setItem('argos_rating', JSON.stringify(newList));
      return newList;
    });
  };

  const downloadCertificate = () => {
    const doc = new jsPDF('l');
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 297, 210, 'F');
    doc.setFillColor(255, 255, 255);
    doc.rect(10, 10, 277, 190, 'F');
    
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(40);
    doc.text("SERTIFIKAT", 148, 60, { align: 'center' });
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(22);
    doc.text("Ushbu sertifikat egasi:", 148, 90, { align: 'center' });
    
    doc.setFontSize(32);
    doc.text(user.name.toUpperCase(), 148, 125, { align: 'center' });
    
    doc.setFontSize(18);
    doc.text(`Argos Test tizimida ${user.points} ball to'pladi.`, 148, 155, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text("Sana: " + new Date().toLocaleDateString(), 40, 185);
    doc.text("Muallif: Jalolov Mirbek", 220, 185);
    
    doc.save(`${user.name}_sertifikat.pdf`);
  };

  const startWordGame = (categoryKey: string) => {
    setGameCategory(categoryKey);
    setGameLevel(1);
    const keywords = QUIZ_DATA[categoryKey].keywords;
    // Start with a shorter word for level 1
    const easyKeywords = keywords.filter(w => w.length <= 5);
    const pool = easyKeywords.length > 0 ? easyKeywords : keywords;
    const randomWord = pool[Math.floor(Math.random() * pool.length)];
    
    setGameWord(randomWord);
    setScrambledWord(randomWord.split('').sort(() => Math.random() - 0.5).join(''));
    setGameGuess('');
    setGameStatus('guessing');
    setGameTime(20);
    setScreen('game');
  };

  const handleWordGameSubmit = () => {
    if (gameGuess.toUpperCase() === gameWord) {
      setGameStatus('correct');
      // Points increase with level
      const pointsEarned = 10 + (gameLevel * 5);
      setUser(prev => ({ ...prev, points: prev.points + pointsEarned }));
      confetti({ particleCount: 50 + (gameLevel * 10), spread: 40 + gameLevel, origin: { y: 0.8 } });
    } else {
      setGameStatus('wrong');
    }
  };

  const nextWord = () => {
    const nextLevel = gameLevel + 1;
    setGameLevel(nextLevel);
    
    const keywords = QUIZ_DATA[gameCategory].keywords;
    
    // Difficulty progression: pick longer words as level increases
    let pool = keywords;
    if (nextLevel < 3) pool = keywords.filter(w => w.length <= 6);
    else if (nextLevel < 6) pool = keywords.filter(w => w.length > 5 && w.length <= 8);
    else pool = keywords.filter(w => w.length > 8);
    
    if (pool.length === 0) pool = keywords; // Fallback

    let next = pool[Math.floor(Math.random() * pool.length)];
    while (next === gameWord && pool.length > 1) {
      next = pool[Math.floor(Math.random() * pool.length)];
    }
    
    setGameWord(next);
    setScrambledWord(next.split('').sort(() => Math.random() - 0.5).join(''));
    setGameGuess('');
    setGameStatus('guessing');
    
    // Time decreases as level increases, minimum 8 seconds
    const nextTime = Math.max(20 - (nextLevel * 1.5), 8);
    setGameTime(Math.floor(nextTime));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUser(prev => ({ ...prev, avatar: event.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="main-container">
      <audio ref={correctSound} src="https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3" />
      <audio ref={wrongSound} src="https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3" />

      {/* Global Header (Optional visibility based on screen) */}
      {screen !== 'login' && screen !== 'result' && (
        <header className="h-16 sm:h-20 bg-primary text-white flex items-center justify-between px-4 sm:px-6 md:px-10 border-b-4 border-accent shrink-0 z-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-accent flex items-center justify-center font-bold text-lg sm:text-xl rounded-sm">A</div>
            <div className="flex flex-col">
              <span className="text-sm sm:text-lg font-bold tracking-tight uppercase leading-none">Argos</span>
              <span className="hidden sm:inline text-[10px] text-accent font-medium tracking-[0.2em] uppercase">Platforma 2026</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 md:gap-8">
            {screen === 'quiz' && (
              <div className="text-right">
                <div className="text-[8px] sm:text-[10px] font-semibold uppercase tracking-wider text-slate-400">Vaqt</div>
                <div className={`text-lg sm:text-2xl font-mono ${timeLeft <= 3 ? 'text-red-500' : 'text-accent'}`}>
                  {formatTime(timeLeft)}
                </div>
              </div>
            )}
            <div className="hidden sm:block h-10 w-[1px] bg-slate-700"></div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-xs sm:text-sm font-bold truncate max-w-[80px] sm:max-w-[120px]">{user.name}</div>
                <div className="text-[9px] text-accent uppercase font-semibold tracking-tighter">PREMIUM</div>
              </div>
              <div 
                className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-slate-700 rounded-full border-2 border-accent overflow-hidden cursor-pointer"
                onClick={() => setScreen('menu')}
              >
                {user.avatar ? (
                  <img src={user.avatar} className="w-full h-full object-cover" alt="User" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-500 to-slate-800"></div>
                )}
              </div>
            </div>
          </div>
        </header>
      )}

      <main className="flex-1 flex overflow-hidden">
        <AnimatePresence mode="wait">
          {screen === 'login' && (
            <motion.div 
              key="login"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center justify-center p-6 bg-white"
            >
              <div className="mb-10 text-center">
                <div className="w-16 h-16 bg-primary text-white flex items-center justify-center font-bold text-3xl mx-auto mb-4 rounded-sm shadow-xl shadow-primary/20">A</div>
                <h1 className="text-2xl font-black text-primary uppercase tracking-tighter">Argos Platforma 2026</h1>
                <p className="geo-label mt-2">Professional Testing Suite</p>
              </div>

              <div className="w-full max-w-sm space-y-4 sm:space-y-6">
                <div className="flex flex-col items-center">
                  <div 
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-slate-100 mb-2 sm:mb-4 flex items-center justify-center cursor-pointer overflow-hidden bg-slate-50 group relative hover:border-accent transition-all"
                    onClick={() => document.getElementById('avatar-input')?.click()}
                  >
                    {user.avatar ? (
                      <img src={user.avatar} className="w-full h-full object-cover" alt="Avatar" />
                    ) : (
                      <UserIcon className="text-slate-300" size={32} />
                    )}
                  </div>
                  <input type="file" id="avatar-input" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                  <p className="text-[10px] text-muted font-bold uppercase cursor-pointer" onClick={() => document.getElementById('avatar-input')?.click()}>
                    Rasm tanlang
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="geo-label block mb-1 px-1">Ism Familiya</label>
                    <input 
                      type="text" 
                      placeholder="Ismingizni kiriting" 
                      className="input-geo"
                      value={user.name}
                      onChange={(e) => setUser(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="geo-label block mb-1 px-1">Kirish kodi</label>
                    <input 
                      type="password" 
                      placeholder="Parol (2026)" 
                      className="input-geo"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <button className="btn-geometric btn-slate w-full mt-4" onClick={handleLogin}>
                    Tizimga Kirish
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {screen === 'menu' && (
            <motion.div 
              key="menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col p-8 md:p-12 overflow-y-auto"
            >
          <div className="flex justify-between items-start sm:items-end flex-col sm:flex-row mb-8 sm:mb-10 gap-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-primary tracking-tight italic font-serif">Yo'nalishlar</h2>
                  <p className="geo-label">Test topshirish uchun yo'nalishni tanlang</p>
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <button className="btn-geometric btn-outline-geo !px-3 sm:!px-4 flex-1 sm:flex-none" onClick={() => setScreen('profile')}>
                    <UserIcon size={16} /> Profil
                  </button>
                  <button className="btn-geometric btn-outline-geo !px-3 sm:!px-4 flex-1 sm:flex-none" onClick={() => setScreen('rating')}>
                    <TrendingUp size={16} /> Reyting
                  </button>
                  <button className="btn-geometric btn-outline-geo !px-3 sm:!px-4 hover:border-red-500 hover:text-red-500" onClick={() => setScreen('login')}>
                    <LogOut size={16} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4 sm:gap-6 pb-20">
                {Object.entries(QUIZ_DATA).map(([key, cat]) => (
                  <button 
                    key={key} 
                    className="flex text-left group transition-all"
                    onClick={() => {
                      setSelectedCategory(key);
                      setShowDifficultySelection(true);
                    }}
                  >
                    <div className="w-16 bg-slate-200 flex items-center justify-center font-bold text-slate-500 group-hover:bg-accent group-hover:text-white transition-colors">
                      {key.substring(0, 1).toUpperCase()}
                    </div>
                    <div className="flex-1 p-6 bg-white border border-slate-200 border-l-0 group-hover:border-accent transition-colors shadow-sm flex items-center justify-between">
                      <div>
                        <span className="text-lg font-bold text-slate-700 block">{cat.title}</span>
                        <span className="text-[10px] text-muted font-bold uppercase tracking-widest">{cat.data.length} ta savol</span>
                      </div>
                      <ChevronRight className="text-slate-300 group-hover:text-accent group-hover:translate-x-1 transition-all" />
                    </div>
                  </button>
                ))}
              </div>

              {/* Difficulty Selection Overlay */}
              <AnimatePresence>
                {showDifficultySelection && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6"
                  >
                    <motion.div 
                      initial={{ scale: 0.9, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.9, y: 20 }}
                      className="bg-white p-6 sm:p-10 max-w-md w-full shadow-2xl rounded-sm mx-4"
                    >
                      <h3 className="text-2xl font-black text-primary italic font-serif mb-2">Qiyinchilik Darajasi</h3>
                      <p className="geo-label mb-8">Tanlangan: {QUIZ_DATA[selectedCategory!].title}</p>
                      
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <button 
                            className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-slate-100 hover:border-accent group transition-all bg-slate-50"
                            onClick={() => startQuiz(selectedCategory!, 'medium')}
                          >
                            <TrendingUp size={32} className="text-slate-300 group-hover:text-accent mb-2" />
                            <span className="font-bold text-slate-800">Testni Boshlash</span>
                          </button>
                          <button 
                            className="flex-1 flex flex-col items-center justify-center p-6 border-2 border-slate-100 hover:border-accent group transition-all bg-slate-50"
                            onClick={() => startWordGame(selectedCategory!)}
                          >
                            <Gamepad size={32} className="text-slate-300 group-hover:text-accent mb-2" />
                            <span className="font-bold text-slate-800">So'z O'yini</span>
                          </button>
                        </div>

                        <button 
                          className="btn-geometric btn-outline-geo w-full mt-6"
                          onClick={() => setShowDifficultySelection(false)}
                        >
                          Bekor qilish
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-auto pt-10 flex justify-center">
                <button 
                  className="text-[10px] font-bold text-muted hover:text-primary transition-colors flex items-center gap-2 uppercase tracking-widest"
                  onClick={() => alert("Argos Platform v2.0\nMuallif: Jalolov Mirbek\nTel: +998 90 507 65 32")}
                >
                  <Info size={14} /> Ilova haqida batafsil
                </button>
              </div>
            </motion.div>
          )}

          {screen === 'quiz' && (
            <motion.div 
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex w-full"
            >
              {/* Left Sidebar Status */}
              <aside className="hidden lg:flex w-72 bg-white border-r border-slate-200 p-8 flex-col shrink-0">
                <div className="mb-10">
                  <h3 className="geo-label mb-4">Yo'nalish</h3>
                  <div className="p-4 bg-slate-50 border-l-4 border-accent-dark">
                    <div className="text-sm font-bold text-slate-800">{QUIZ_DATA[currentCategory].title}</div>
                    <div className="text-[11px] text-slate-500 lowercase">Test topshirish jarayoni</div>
                  </div>
                </div>

                <div className="mb-10">
                  <h3 className="geo-label mb-4">DARAJASI</h3>
                  <div className={`p-4 border-l-4 font-bold text-sm uppercase tracking-widest ${difficulty === 'easy' ? 'bg-green-50 border-green-500 text-green-700' : difficulty === 'medium' ? 'bg-orange-50 border-orange-500 text-orange-700' : 'bg-red-50 border-red-500 text-red-700'}`}>
                    {difficulty}
                  </div>
                </div>

                <div className="mb-10">
                  <h3 className="geo-label mb-4">Savollar Progressi</h3>
                  <div className="grid grid-cols-4 gap-2">
                    {QUIZ_DATA[currentCategory].data.map((_, idx) => {
                      let statusClass = "border border-slate-300 text-slate-400 font-medium";
                      if (idx < questionIndex) statusClass = "bg-accent text-white font-bold";
                      else if (idx === questionIndex) statusClass = "bg-primary text-white font-bold";
                      
                      return (
                        <div key={idx} className={`h-8 flex items-center justify-center text-xs rounded-sm transition-colors ${statusClass}`}>
                          {(idx + 1).toString().padStart(2, '0')}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-auto p-4 bg-primary rounded-sm shadow-xl shadow-primary/20">
                  <div className="text-[10px] text-accent uppercase font-bold tracking-widest mb-1">To'g'ri javoblar</div>
                  <div className="text-2xl font-bold text-white">
                    {user.correctAnswers} <span className="text-slate-500 text-sm italic">/ {QUIZ_DATA[currentCategory].data.length}</span>
                  </div>
                  <div className="w-full bg-slate-700 h-1 mt-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-accent h-full transition-all duration-500" 
                      style={{ width: `${(user.correctAnswers / QUIZ_DATA[currentCategory].data.length) * 100}%` }}
                    />
                  </div>
                </div>
              </aside>

              {/* Quiz Main Area */}
              <div className="flex-1 p-6 md:p-12 flex flex-col">
                <div className="flex items-center gap-4 mb-6">
                  <span className="px-3 py-1 bg-slate-200 text-slate-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
                    Savol #{(questionIndex + 1).toString().padStart(2, '0')}
                  </span>
                  <div className="h-[1px] flex-1 bg-slate-200"></div>
                </div>

                <div className="flex-1 flex flex-col">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800 leading-tight mb-8 sm:mb-12 max-w-2xl italic font-serif">
                    {QUIZ_DATA[currentCategory].data[questionIndex].q}
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:gap-6">
                    {QUIZ_DATA[currentCategory].data[questionIndex].a.map((opt, i) => {
                      const isCorrect = i === QUIZ_DATA[currentCategory].data[questionIndex].c;
                      const isSelected = selectedOption === i;
                      
                      let letterBg = "bg-slate-200";
                      let letterText = "text-slate-500";
                      let contentBorder = "border-slate-200";
                      let contentBg = "bg-white";

                      if (isSelected) {
                        letterBg = "bg-primary";
                        letterText = "text-white";
                        contentBorder = "border-primary border-2";
                        contentBg = "bg-slate-50";
                      }

                      return (
                        <motion.button 
                          key={i}
                          disabled={isAnswered}
                          onClick={() => handleAnswer(i)}
                          initial={false}
                          animate={isAnswered && isSelected ? { 
                            scale: [1, 1.02, 1],
                          } : { scale: 1 }}
                          transition={{ duration: 0.3 }}
                          className="flex items-stretch text-left group transition-all"
                        >
                          <div className={`w-14 flex items-center justify-center font-bold transition-colors ${letterBg} ${letterText} ${!isAnswered ? 'group-hover:bg-accent group-hover:text-white' : ''}`}>
                            {String.fromCharCode(65 + i)}
                          </div>
                          <div className={`flex-1 p-6 border border-l-0 transition-all shadow-sm ${contentBg} ${contentBorder} ${!isAnswered ? 'group-hover:border-accent' : ''} flex items-center justify-between`}>
                            <span className="text-lg font-medium text-slate-700">{opt}</span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <footer className="mt-8 flex flex-col sm:flex-row justify-between items-stretch sm:items-center border-t border-slate-100 pt-8 gap-4">
                  <button 
                    className="btn-geometric btn-outline-geo" 
                    onClick={() => confirm("Testdan chiqasizmi?") && setScreen('menu')}
                  >
                    🔙 Chiqish
                  </button>
                  <div className="flex gap-2 sm:gap-4">
                    <button className="btn-geometric btn-slate !bg-slate-100 !text-slate-400 !cursor-not-allowed flex-1 sm:flex-initial">
                      ⬅ Oldingi
                    </button>
                    <button className="btn-geometric btn-teal flex-1 sm:flex-initial">
                      Test davom etmoqda...
                    </button>
                  </div>
                </footer>
              </div>
            </motion.div>
          )}

          {screen === 'result' && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full flex-1 flex flex-col p-12 bg-white"
            >
              <div className="max-w-3xl mx-auto w-full flex flex-col items-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-accent text-white flex items-center justify-center font-bold text-2xl sm:text-3xl mb-4 sm:mb-6 rounded-sm shadow-xl shadow-accent/30">
                  <Award size={32} />
                </div>
                <h1 className="text-4xl sm:text-5xl font-black text-primary italic font-serif italic mb-2 text-center">Test Yakunlandi</h1>
                <p className="geo-label mb-8 sm:mb-12">Natijalar tahlili</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 w-full mb-12">
                  <div className="p-6 sm:p-10 border-4 border-slate-100 bg-slate-50 relative overflow-hidden flex flex-col items-center">
                    <div className="absolute top-0 right-0 p-2 opacity-5">
                      <TrendingUp size={80} />
                    </div>
                    <span className="geo-label mb-2 text-[10px] sm:text-xs">Umumiy Ball</span>
                    <span className="text-4xl sm:text-6xl font-black text-primary">{user.points}</span>
                  </div>
                  <div className="p-6 sm:p-10 border-4 border-slate-100 bg-slate-50 relative overflow-hidden flex flex-col items-center">
                    <div className="absolute top-0 right-0 p-2 opacity-5">
                      <CheckCircle2 size={80} />
                    </div>
                    <span className="geo-label mb-2 text-[10px] sm:text-xs">To'g'ri Javoblar</span>
                    <span className="text-4xl sm:text-6xl font-black text-accent">{user.correctAnswers}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full">
                  <button className="btn-geometric btn-teal flex-1 !py-3 sm:!py-5 text-[10px] sm:text-sm" onClick={downloadCertificate}>
                    <Download size={20} /> Sertifikat (PDF)
                  </button>
                  <button className="btn-geometric btn-slate flex-1 !py-3 sm:!py-5 text-[10px] sm:text-sm" onClick={() => setScreen('menu')}>
                    <Home size={20} /> Asosiy Sahifa
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {screen === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex-1 flex flex-col p-4 sm:p-8 md:p-12 overflow-y-auto bg-white"
            >
              <div className="flex items-center gap-4 mb-10">
                <button className="btn-geometric btn-outline-geo !p-2" onClick={() => setScreen('menu')}>
                  <ArrowLeft size={24} />
                </button>
                <div>
                  <h1 className="text-3xl font-black text-primary tracking-tight font-serif italic">Foydalanuvchi Profili</h1>
                  <p className="geo-label">Shaxsiy ma'lumotlar va yutuqlar</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-10">
                {/* User Info Card */}
                <div className="lg:col-span-1 space-y-4 sm:space-y-6">
                  <div className="p-6 sm:p-8 border-4 border-slate-100 bg-slate-50 flex flex-col items-center text-center">
                    <div 
                      className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-accent mb-4 sm:mb-6 overflow-hidden bg-white shadow-xl flex items-center justify-center cursor-pointer relative group"
                      onClick={() => document.getElementById('profile-avatar-input')?.click()}
                    >
                      {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="Avatar" /> : <UserIcon className="text-slate-200" size={64} />}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                         <Settings className="text-white" size={24} />
                      </div>
                    </div>
                    <input type="file" id="profile-avatar-input" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                    
                    <h2 className="text-2xl font-black text-primary">{user.name}</h2>
                    <p className="text-xs text-muted uppercase font-bold tracking-widest mt-1">Platforma Azosi</p>
                    
                    <div className="w-full h-[1px] bg-slate-200 my-6"></div>
                    
                    <div className="w-full grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <p className="geo-label mb-1">Muvaffaqiyat</p>
                        <p className="text-xl font-bold text-primary">{user.history.length}</p>
                      </div>
                      <div className="text-center">
                        <p className="geo-label mb-1">Yutuqlar</p>
                        <p className="text-xl font-bold text-accent">{user.achievements.filter(a => a.unlockedAt).length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Achievements List */}
                  <div className="p-6 border border-slate-200">
                    <h3 className="geo-label mb-4 flex items-center gap-2">
                       <Award size={14} className="text-accent" /> Yutuqlar
                    </h3>
                    <div className="space-y-4">
                      {user.achievements.map((ach) => (
                        <div key={ach.id} className={`flex items-center gap-4 p-3 rounded-sm ${ach.unlockedAt ? 'bg-accent/5 opacity-100' : 'opacity-40 grayscale'}`}>
                          <div className="text-2xl">{ach.icon}</div>
                          <div>
                            <p className="text-sm font-bold text-primary leading-tight">{ach.title}</p>
                            <p className="text-[10px] text-slate-500 leading-tight">{ach.description}</p>
                            {ach.unlockedAt && <p className="text-[10px] text-accent font-bold mt-1 uppercase tracking-tighter">Ochilgan: {ach.unlockedAt}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* History and Analytics */}
                <div className="md:col-span-1 lg:col-span-2 space-y-6">
                   <div className="p-4 sm:p-6 border border-slate-200 h-full min-h-[400px]">
                     <h3 className="geo-label mb-6 flex items-center gap-2">
                        <History size={14} className="text-primary" /> Testlar Tarixi
                     </h3>
                     
                     <div className="space-y-3 sm:space-y-4">
                        {user.history.length > 0 ? user.history.map((h, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 sm:p-5 border border-slate-100 hover:border-slate-300 transition-colors bg-white gap-2">
                            <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
                              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-100 flex items-center justify-center font-bold text-slate-400 shrink-0 text-xs sm:text-base">
                                {idx + 1}
                              </div>
                              <div className="overflow-hidden">
                                <p className="font-bold text-slate-800 text-xs sm:text-base truncate">{h.category}</p>
                                <p className="text-[8px] sm:text-[10px] text-muted uppercase font-medium truncate">{h.date}</p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="flex items-center gap-1 sm:gap-2 justify-end">
                                <span className={`text-[8px] sm:text-[9px] font-black uppercase px-1.5 sm:px-2 py-0.5 rounded-sm ${h.difficulty === 'easy' ? 'bg-green-100 text-green-700' : h.difficulty === 'medium' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>
                                  {h.difficulty}
                                </span>
                                <Star size={10} className="hidden sm:block text-yellow-500 fill-yellow-500" />
                                <span className="font-black text-primary text-xs sm:text-base">{h.points} b</span>
                              </div>
                              <p className="text-[8px] sm:text-[10px] text-accent-dark font-bold uppercase tracking-wider">
                                {h.correct} / {h.total}
                              </p>
                            </div>
                          </div>
                        )) : (
                          <div className="py-20 text-center flex flex-col items-center opacity-30">
                            <History size={48} className="mb-4" />
                            <p className="geo-label">Hozircha testlar topshirilmagan</p>
                          </div>
                        )}
                     </div>
                   </div>
                </div>
              </div>
            </motion.div>
          )}

          {screen === 'rating' && (
            <motion.div 
              key="rating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex-1 flex flex-col p-4 sm:p-8 md:p-12 overflow-hidden bg-white"
            >
              <div className="flex items-center gap-4 mb-6 sm:mb-10">
                <button className="btn-geometric btn-outline-geo !p-2" onClick={() => setScreen('menu')}>
                  <ArrowLeft size={24} />
                </button>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight font-serif italic">Top Foydalanuvchilar</h1>
                  <p className="geo-label">Eng yuqori natija 10 ta kishi</p>
                </div>
              </div>

              <div className="flex-1 overflow-x-auto border border-slate-200">
                <table className="w-full text-left border-collapse min-w-[450px] sm:min-w-[600px]">
                  <thead>
                    <tr className="bg-primary text-white sticky top-0 z-20">
                      <th className="p-3 sm:p-6 geo-label !text-white border-b-0 whitespace-nowrap text-[8px] sm:text-[10px]">O'rin</th>
                      <th className="p-3 sm:p-6 geo-label !text-white border-b-0 whitespace-nowrap text-[8px] sm:text-[10px]">Foydalanuvchi</th>
                      <th className="p-3 sm:p-6 geo-label !text-white border-b-0 text-center whitespace-nowrap text-[8px] sm:text-[10px]">Natija</th>
                      <th className="p-3 sm:p-6 geo-label !text-white border-b-0 text-right whitespace-nowrap text-[8px] sm:text-[10px]">Vaqt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ratings.length > 0 ? ratings.map((entry, idx) => (
                      <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="p-4 sm:p-6 font-mono text-slate-400">{(idx + 1).toString().padStart(2, '0')}</td>
                        <td className="p-4 sm:p-6">
                          <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-slate-100 overflow-hidden border-2 border-slate-200 rounded-sm shrink-0">
                              {entry.img ? <img src={entry.img} alt={entry.name} className="w-full h-full object-cover" /> : <UserIcon className="text-slate-300 w-full h-full p-1.5 sm:p-2" />}
                            </div>
                            <span className="font-bold text-slate-800 truncate max-w-[100px] sm:max-w-none">{entry.name}</span>
                          </div>
                        </td>
                        <td className="p-4 sm:p-6 text-center">
                          <span className="inline-block px-3 sm:px-4 py-1 bg-accent/10 text-accent-dark font-black tracking-widest text-[10px] sm:text-xs md:text-sm rounded-full">
                            {entry.pts}
                          </span>
                        </td>
                        <td className="p-4 sm:p-6 text-right font-mono text-slate-400 text-[10px]">
                          {entry.time}
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={4} className="p-20 text-center italic text-slate-400">
                          Hozircha natijalar mavjud emas
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {screen === 'game' && (
            <motion.div 
              key="game"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full flex-1 flex flex-col items-center justify-center p-6 bg-slate-50"
            >
              <div className="max-w-md w-full bg-white p-10 shadow-2xl border-b-8 border-accent">
                <div className="flex justify-between items-center mb-8">
                  <button className="p-2 hover:bg-slate-100 rounded-full transition-colors" onClick={() => setScreen('menu')}>
                    <ArrowLeft size={24} />
                  </button>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Vaqt</div>
                      <div className={`text-xl font-mono ${gameTime <= 5 ? 'text-red-500 animate-pulse' : 'text-primary'}`}>
                        {gameTime}s
                      </div>
                    </div>
                    <div className="text-right border-l pl-4">
                      <p className="geo-label">So'z O'yini (Daraja: {gameLevel})</p>
                      <p className="text-xs font-bold text-slate-400">{QUIZ_DATA[gameCategory].title}</p>
                    </div>
                  </div>
                </div>

                <div className="text-center mb-10">
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-300 mb-2">Harflarni tartiblang</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {scrambledWord.split('').map((char, i) => (
                      <motion.div 
                        key={i}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="w-10 h-12 bg-primary text-white flex items-center justify-center text-xl font-black rounded-sm shadow-lg"
                      >
                        {char}
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <input 
                      type="text" 
                      className={`input-geo text-center text-2xl font-black tracking-widest uppercase transition-all ${gameStatus === 'correct' ? 'border-accent text-accent' : (gameStatus === 'wrong' || gameStatus === 'timeout') ? 'border-red-500 text-red-500 animate-shake' : ''}`}
                      placeholder="SIZNING JAVOBINGIZ"
                      value={gameGuess}
                      disabled={gameStatus === 'correct' || gameStatus === 'timeout'}
                      onChange={(e) => {
                        setGameGuess(e.target.value);
                        setGameStatus('guessing');
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && gameStatus === 'guessing' && handleWordGameSubmit()}
                    />
                  </div>

                  {gameStatus === 'correct' ? (
                    <div className="space-y-4">
                      <div className="p-4 bg-accent/10 border-l-4 border-accent text-accent-dark font-bold">
                        🎉 Barakalla! So'z to'g'ri topildi. +15 ball!
                      </div>
                      <button className="btn-geometric btn-teal w-full" onClick={nextWord}>
                        Keyingi So'z
                      </button>
                    </div>
                  ) : gameStatus === 'timeout' ? (
                    <div className="space-y-4">
                      <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 font-bold">
                        ⏰ Vaqt tugadi! To'g'ri javob: <span className="uppercase text-red-900 underline">{gameWord}</span>
                      </div>
                      <button className="btn-geometric btn-slate w-full" onClick={nextWord}>
                        Keyingi So'zni ko'rish
                      </button>
                    </div>
                  ) : (
                    <button className="btn-geometric btn-slate w-full" onClick={handleWordGameSubmit}>
                      Tekshirish
                    </button>
                  )}
                  
                  <button className="btn-geometric btn-outline-geo w-full" onClick={() => setScreen('menu')}>
                    O'yinni yakunlash
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Bar Info */}
      <div className="h-8 bg-slate-100 flex items-center justify-between px-6 md:px-10 text-[10px] text-slate-500 font-medium shrink-0 border-t border-slate-200">
        <div>Platforma: ARGOS v2.04 | Litsenziya: Jalolov Mirbek</div>
        <div className="hidden sm:flex gap-6">
          <span>📞 Murojaat: +998 90 507 65 32</span>
          <span className="text-accent-dark flex items-center gap-1.5 font-bold uppercase tracking-widest">
            <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse"></span>
            Tizim onlayn
          </span>
        </div>
      </div>
    </div>
  );
}
