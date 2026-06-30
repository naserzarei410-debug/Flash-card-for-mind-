/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Plus, 
  Settings, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight,
  Volume2, 
  RotateCcw, 
  Trash2, 
  Search, 
  FileText, 
  LayoutGrid, 
  CheckCircle2, 
  Calendar, 
  Flame, 
  FolderPlus, 
  Sliders, 
  Download, 
  Upload, 
  X, 
  BookOpen, 
  Award, 
  Eye, 
  Layers, 
  Languages, 
  Activity, 
  Info,
  Check,
  AlertTriangle,
  HelpCircle,
  Play
} from 'lucide-react';

// ==========================================
// TYPES & INTERFACES
// ==========================================

interface Card {
  id: string;
  deckId: string;
  front: string;
  back: string;
  status: 'new' | 'learning' | 'graduated';
  difficulty: 'easy' | 'medium' | 'hard' | 'very_hard';
  interval: number; // in days
  easeFactor: number; // default SM-2 ease factor (2.5)
  repetitions: number;
  nextReviewDate: string; // ISO date string
  createdDate: string; // ISO date string
  tags: string[];
}

interface Deck {
  id: string;
  name: string;
  description: string;
  color: string; // Color key for theme classes
  icon: string; // Lucide icon key
  createdDate: string;
}

interface DailyProgress {
  date: string; // YYYY-MM-DD
  studiedCount: number;
  correctCount: number;
}

interface AppSettings {
  soundEnabled: boolean;
  voiceName: string;
  autoPronounce: boolean;
  dailyGoal: number;
  theme: 'slate' | 'sepia' | 'obsidian';
  geminiApiKey: string;
}

// Default initial decks
const INITIAL_DECKS: Deck[] = [
  {
    id: 'deck-1',
    name: 'اصطلاحات کاربردی انگلیسی',
    description: 'اصطلاحات پرکاربرد روزمره زبان انگلیسی به همراه معنی و تلفظ صوتی',
    color: 'amber',
    icon: 'languages',
    createdDate: new Date().toISOString()
  },
  {
    id: 'deck-2',
    name: 'پایتون برای برنامه‌نویسان',
    description: 'نکات کلیدی، متدها و الگوهای پر تکرار در برنامه‌نویسی پایتون',
    color: 'emerald',
    icon: 'code',
    createdDate: new Date().toISOString()
  }
];

// Default initial cards
const INITIAL_CARDS: Card[] = [
  // English idioms cards
  {
    id: 'card-1-1',
    deckId: 'deck-1',
    front: 'Break a leg!',
    back: 'موفق باشی! (به ویژه قبل از اجرای نمایش یا آزمون)',
    status: 'new',
    difficulty: 'medium',
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString(),
    createdDate: new Date().toISOString(),
    tags: ['اصطلاحات', 'مکالمه']
  },
  {
    id: 'card-1-2',
    deckId: 'deck-1',
    front: 'Bite the bullet',
    back: 'دندان روی جگر گذاشتن / با سختی‌ها روبرو شدن و تحمل کردن شرایط ناگزیر',
    status: 'new',
    difficulty: 'hard',
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString(),
    createdDate: new Date().toISOString(),
    tags: ['اصطلاحات']
  },
  {
    id: 'card-1-3',
    deckId: 'deck-1',
    front: 'Under the weather',
    back: 'حال خوشی نداشتن / کمی بیمار یا کسل بودن',
    status: 'new',
    difficulty: 'easy',
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString(),
    createdDate: new Date().toISOString(),
    tags: ['مکالمه']
  },
  {
    id: 'card-1-4',
    deckId: 'deck-1',
    front: 'Spill the beans',
    back: 'راز را فاش کردن / دهان لقی کردن',
    status: 'new',
    difficulty: 'medium',
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString(),
    createdDate: new Date().toISOString(),
    tags: ['اصطلاحات']
  },

  // Python cards
  {
    id: 'card-2-1',
    deckId: 'deck-2',
    front: 'How do you reverse a list in Python?',
    back: 'my_list.reverse() (در محل معکوس می‌کند) یا my_list[::-1] (کپی معکوس ایجاد می‌کند)',
    status: 'new',
    difficulty: 'easy',
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString(),
    createdDate: new Date().toISOString(),
    tags: ['مقدماتی', 'لیست']
  },
  {
    id: 'card-2-2',
    deckId: 'deck-2',
    front: 'What is the difference between list and tuple?',
    back: 'لیست‌ها قابل تغییر (Mutable) هستند ولی تاپل‌ها غیرقابل تغییر (Immutable) می‌باشند.',
    status: 'new',
    difficulty: 'medium',
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString(),
    createdDate: new Date().toISOString(),
    tags: ['مفاهیم', 'ساختار_داده']
  },
  {
    id: 'card-2-3',
    deckId: 'deck-2',
    front: 'How do you handle exceptions in Python?',
    back: 'با استفاده از بلوک‌های try, except, else, finally',
    status: 'new',
    difficulty: 'medium',
    interval: 0,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString(),
    createdDate: new Date().toISOString(),
    tags: ['خطایابی']
  }
];

// ==========================================
// SOUND EFFECT SYNTHESIZER (WEB AUDIO API)
// ==========================================

const playSound = (type: 'flip' | 'click' | 'success' | 'hard' | 'complete' | 'delete', enabled: boolean) => {
  if (!enabled) return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === 'click') {
      // Wood click sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } else if (type === 'flip') {
      // Soft card sliding/brush sound
      const bufferSize = ctx.sampleRate * 0.15; // 150ms
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      // Generate white-like noise for friction sound
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1000, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.15);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      
      noiseNode.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noiseNode.start();
    } else if (type === 'success') {
      // Clean, beautiful rising chime
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc1.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, ctx.currentTime + 0.04); // G5
      osc2.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.12); // C6
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 0.35);
      osc2.stop(ctx.currentTime + 0.35);
    } else if (type === 'hard') {
      // Dull warm low thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(50, ctx.currentTime + 0.2);
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'complete') {
      // Beautiful cascading fan-fare
      const frequencies = [329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // E4, G4, C5, E5, G5, C6
      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);
        
        gain.gain.setValueAtTime(0.0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + idx * 0.06 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.06 + 0.3);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.06);
        osc.stop(ctx.currentTime + idx * 0.06 + 0.3);
      });
    } else if (type === 'delete') {
      // Soft falling swoop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.18);
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(500, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    }
  } catch (err) {
    console.warn("Audio Context could not be initialized:", err);
  }
};

// ==========================================
// TEXT TO SPEECH (PRO-VOICE API)
// ==========================================

const speakText = (text: string, voiceName: string) => {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel(); // Stop any active speech
  
  // Clean text from Markdown or special chars
  const cleanText = text.replace(/[*_`~[\]]/g, '');
  
  const utterance = new SpeechSynthesisUtterance(cleanText);
  
  // Detect language
  const englishRegex = /[a-zA-Z]/;
  if (englishRegex.test(cleanText)) {
    utterance.lang = 'en-US';
  } else {
    utterance.lang = 'fa-IR';
  }
  
  if (voiceName) {
    const voices = window.speechSynthesis.getVoices();
    const selectedVoice = voices.find(v => v.name === voiceName);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
  }
  
  window.speechSynthesis.speak(utterance);
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function App() {
  // --- Navigation & States ---
  const [activeScreen, setActiveScreen] = useState<'start' | 'study' | 'add-deck' | 'add-card' | 'deck-detail' | 'settings'>('start');
  
  // --- Core Persistent Data ---
  const [decks, setDecks] = useState<Deck[]>(() => {
    const saved = localStorage.getItem('anki_decks_v1');
    return saved ? JSON.parse(saved) : INITIAL_DECKS;
  });
  
  const [cards, setCards] = useState<Card[]>(() => {
    const saved = localStorage.getItem('anki_cards_v1');
    return saved ? JSON.parse(saved) : INITIAL_CARDS;
  });
  
  const [progress, setProgress] = useState<DailyProgress[]>(() => {
    const saved = localStorage.getItem('anki_progress_v1');
    if (saved) return JSON.parse(saved);
    
    // Create baseline 7 days of empty history
    const baseline: DailyProgress[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      baseline.push({ date: dateStr, studiedCount: 0, correctCount: 0 });
    }
    return baseline;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('anki_settings_v1');
    return saved ? JSON.parse(saved) : {
      soundEnabled: true,
      voiceName: '',
      autoPronounce: true,
      dailyGoal: 15,
      theme: 'slate',
      geminiApiKey: ''
    };
  });

  // --- UI Interactivity States ---
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [studyCards, setStudyCards] = useState<Card[]>([]);
  const [currentStudyIdx, setCurrentStudyIdx] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isCardLeaving, setIsCardLeaving] = useState<boolean>(false);
  const [studySessionCompleted, setStudySessionCompleted] = useState<boolean>(false);
  
  // Stats summary for the active study session
  const [sessionStats, setSessionStats] = useState({ studied: 0, easy: 0, medium: 0, hard: 0, veryHard: 0 });

  // Add Deck form
  const [newDeckName, setNewDeckName] = useState('');
  const [newDeckDesc, setNewDeckDesc] = useState('');
  const [newDeckColor, setNewDeckColor] = useState('amber');
  const [newDeckIcon, setNewDeckIcon] = useState('layers');

  // Add Card form
  const [newCardFront, setNewCardFront] = useState('');
  const [newCardBack, setNewCardBack] = useState('');
  const [newCardTags, setNewCardTags] = useState('');
  const [targetDeckId, setTargetDeckId] = useState('');

  // Search & Filter state for Decks
  const [cardSearchQuery, setCardSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'learning' | 'graduated'>('all');

  // AI Generator Form States (OPTIONAL PREMIUM FEATURE)
  const [aiTopic, setAiTopic] = useState('');
  const [aiCount, setAiCount] = useState<number>(5);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuccessMsg, setAiSuccessMsg] = useState<string | null>(null);

  // SpeechSynthesis voices list
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Flip 3D effect audio context ref
  const cardRef = useRef<HTMLDivElement>(null);

  // Sync to LocalStorage on modifications
  useEffect(() => {
    localStorage.setItem('anki_decks_v1', JSON.stringify(decks));
  }, [decks]);

  useEffect(() => {
    localStorage.setItem('anki_cards_v1', JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem('anki_progress_v1', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem('anki_settings_v1', JSON.stringify(settings));
  }, [settings]);

  // Load Speech Voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Set RTL support globally for Farsi language feel
  useEffect(() => {
    document.documentElement.dir = 'rtl';
  }, []);

  // --- Helper Date Strings ---
  const getTodayDateString = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getPersianDateStr = () => {
    // Elegant localized calendar string fallback
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('fa-IR', options);
  };

  // --- Streak Calculator ---
  const calculateStreak = () => {
    let streak = 0;
    const sortedProgress = [...progress].sort((a, b) => b.date.localeCompare(a.date));
    const todayStr = getTodayDateString();
    
    // Find today's entry
    const todayIndex = sortedProgress.findIndex(p => p.date === todayStr);
    
    // If not found, check yesterday
    let checkDate = new Date();
    if (todayIndex === -1 || sortedProgress[todayIndex].studiedCount === 0) {
      checkDate.setDate(checkDate.getDate() - 1);
    }
    
    let currentCheckStr = checkDate.toISOString().split('T')[0];
    
    while (true) {
      const dayEntry = sortedProgress.find(p => p.date === currentCheckStr);
      if (dayEntry && dayEntry.studiedCount > 0) {
        streak++;
        // Move to day before
        const prevDate = new Date(currentCheckStr);
        prevDate.setDate(prevDate.getDate() - 1);
        currentCheckStr = prevDate.toISOString().split('T')[0];
      } else {
        break;
      }
    }
    return streak;
  };

  // --- Study Scheduler (SM-2 Algorithm implementation) ---
  const processCardReview = (cardId: string, easeRating: 'very_hard' | 'hard' | 'medium' | 'easy') => {
    // Ratings mapping for SM-2
    // very_hard: 0, hard: 1, medium: 2, easy: 3
    let score = 2; // Medium default
    if (easeRating === 'very_hard') score = 0;
    if (easeRating === 'hard') score = 1;
    if (easeRating === 'medium') score = 2;
    if (easeRating === 'easy') score = 3;

    setCards(prevCards => {
      return prevCards.map(c => {
        if (c.id !== cardId) return c;

        let { repetitions, easeFactor, interval, status } = c;

        // Apply SuperMemo-2 Spaced Repetition Logic
        if (score >= 2) { // Correct responses (Medium and Easy)
          if (repetitions === 0) {
            interval = 1;
          } else if (repetitions === 1) {
            interval = 4;
          } else {
            interval = Math.round(interval * easeFactor);
          }
          repetitions++;
          status = 'graduated';
        } else { // Incorrect/Hard responses (Very Hard and Hard)
          repetitions = 0;
          interval = 1; // Needs review tomorrow
          status = 'learning';
        }

        // Adjust Ease Factor (EF)
        // EF = EF + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02))
        // Since we mapped score to 0..3, we can customize EF drift:
        if (easeRating === 'easy') {
          easeFactor = Math.min(3.0, easeFactor + 0.15);
        } else if (easeRating === 'very_hard') {
          easeFactor = Math.max(1.3, easeFactor - 0.2);
        } else if (easeRating === 'hard') {
          easeFactor = Math.max(1.3, easeFactor - 0.1);
        }

        // Calculate next review date
        const nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + interval);

        return {
          ...c,
          repetitions,
          easeFactor,
          interval,
          status,
          difficulty: easeRating,
          nextReviewDate: nextDate.toISOString()
        };
      });
    });

    // --- Record Daily Progress Activity ---
    const todayStr = getTodayDateString();
    setProgress(prev => {
      const hasToday = prev.some(p => p.date === todayStr);
      if (hasToday) {
        return prev.map(p => {
          if (p.date === todayStr) {
            return {
              ...p,
              studiedCount: p.studiedCount + 1,
              correctCount: p.correctCount + (score >= 2 ? 1 : 0)
            };
          }
          return p;
        });
      } else {
        // Append new day and remove oldest to keep 7 days
        const newDay: DailyProgress = {
          date: todayStr,
          studiedCount: 1,
          correctCount: score >= 2 ? 1 : 0
        };
        const nextProgress = [...prev, newDay];
        if (nextProgress.length > 7) nextProgress.shift();
        return nextProgress;
      }
    });

    // Update active stats
    setSessionStats(prev => {
      const next = { ...prev, studied: prev.studied + 1 };
      if (easeRating === 'easy') next.easy++;
      if (easeRating === 'medium') next.medium++;
      if (easeRating === 'hard') next.hard++;
      if (easeRating === 'very_hard') next.veryHard++;
      return next;
    });
  };

  // --- Study Handlers ---
  const startStudySession = (deckId: string) => {
    playSound('click', settings.soundEnabled);
    const todayISO = new Date().toISOString();
    
    // Filter due cards: either nextReviewDate is in the past, or never reviewed (repetitions=0)
    const deckCards = cards.filter(c => {
      if (c.deckId !== deckId) return false;
      const reviewDate = new Date(c.nextReviewDate);
      const now = new Date();
      return reviewDate <= now || c.repetitions === 0;
    });

    if (deckCards.length === 0) {
      // If there are no due cards, study any cards from this deck (to practice)
      const allDeckCards = cards.filter(c => c.deckId === deckId);
      if (allDeckCards.length === 0) {
        alert("این دسته بندی فاقد کارت است! ابتدا چند کارت اضافه کنید.");
        return;
      }
      setStudyCards(allDeckCards);
    } else {
      setStudyCards(deckCards);
    }

    setSelectedDeckId(deckId);
    setCurrentStudyIdx(0);
    setIsFlipped(false);
    setStudySessionCompleted(false);
    setSessionStats({ studied: 0, easy: 0, medium: 0, hard: 0, veryHard: 0 });
    setActiveScreen('study');

    // Pronounce first card automatically if set
    if (settings.autoPronounce && deckCards.length > 0) {
      setTimeout(() => {
        speakText(deckCards[0].front, settings.voiceName);
      }, 600);
    }
  };

  const handleFlipCard = () => {
    playSound('flip', settings.soundEnabled);
    setIsFlipped(!isFlipped);
    
    if (!isFlipped && settings.autoPronounce) {
      speakText(studyCards[currentStudyIdx].back, settings.voiceName);
    }
  };

  const handleDifficultySelection = (rating: 'very_hard' | 'hard' | 'medium' | 'easy') => {
    if (rating === 'easy' || rating === 'medium') {
      playSound('success', settings.soundEnabled);
    } else {
      playSound('hard', settings.soundEnabled);
    }

    const activeCard = studyCards[currentStudyIdx];
    processCardReview(activeCard.id, rating);

    // Slide out animation trigger
    setIsCardLeaving(true);

    setTimeout(() => {
      setIsFlipped(false);
      setIsCardLeaving(false);
      
      if (currentStudyIdx + 1 < studyCards.length) {
        setCurrentStudyIdx(prev => prev + 1);
        // Autopronounce next card
        if (settings.autoPronounce) {
          speakText(studyCards[currentStudyIdx + 1].front, settings.voiceName);
        }
      } else {
        setStudySessionCompleted(true);
        playSound('complete', settings.soundEnabled);
      }
    }, 280);
  };

  // --- Add Deck Handlers ---
  const handleCreateDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckName.trim()) return;

    playSound('success', settings.soundEnabled);
    const newDeck: Deck = {
      id: `deck-${Date.now()}`,
      name: newDeckName.trim(),
      description: newDeckDesc.trim() || 'فاقد توضیحات دسته بندی',
      color: newDeckColor,
      icon: newDeckIcon,
      createdDate: new Date().toISOString()
    };

    setDecks(prev => [...prev, newDeck]);
    setNewDeckName('');
    setNewDeckDesc('');
    setActiveScreen('start');
  };

  // --- Add Card Handlers ---
  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardFront.trim() || !newCardBack.trim() || !targetDeckId) return;

    playSound('success', settings.soundEnabled);
    const parsedTags = newCardTags
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    const newCard: Card = {
      id: `card-${Date.now()}`,
      deckId: targetDeckId,
      front: newCardFront.trim(),
      back: newCardBack.trim(),
      status: 'new',
      difficulty: 'medium',
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewDate: new Date().toISOString(),
      createdDate: new Date().toISOString(),
      tags: parsedTags.length > 0 ? parsedTags : ['کاربردی']
    };

    setCards(prev => [...prev, newCard]);
    setNewCardFront('');
    setNewCardBack('');
    setNewCardTags('');
    
    // Brief success indicator
    setAiSuccessMsg("کارت جدید با موفقیت اضافه شد!");
    setTimeout(() => setAiSuccessMsg(null), 3000);
  };

  const handleDeleteCard = (cardId: string) => {
    if (confirm("آیا از حذف این کارت مطمئن هستید؟")) {
      playSound('delete', settings.soundEnabled);
      setCards(prev => prev.filter(c => c.id !== cardId));
    }
  };

  const handleDeleteDeck = (deckId: string) => {
    if (confirm("آیا از حذف کامل این دسته بندی و تمام کارت‌های درون آن مطمئن هستید؟")) {
      playSound('delete', settings.soundEnabled);
      setDecks(prev => prev.filter(d => d.id !== deckId));
      setCards(prev => prev.filter(c => c.deckId !== deckId));
      setActiveScreen('start');
    }
  };

  // --- OPTIONAL: GEMINI AI CARD GENERATOR ---
  const handleGenerateCardsAI = async () => {
    const keyToUse = settings.geminiApiKey || process.env.GEMINI_API_KEY;
    if (!keyToUse) {
      setAiError("لطفا ابتدا کلید عمومی API دوقلو (Gemini API Key) خود را در بخش تنظیمات وارد کنید یا از کلید سرور استفاده کنید.");
      return;
    }

    if (!aiTopic.trim()) {
      setAiError("لطفا موضوع یا متنی وارد کنید تا هوش مصنوعی بتواند از آن کارت لایتنر بسازد.");
      return;
    }

    if (!targetDeckId) {
      setAiError("لطفا یک دسته بندی برای ذخیره کارت‌های تولیدی هوش مصنوعی انتخاب کنید.");
      return;
    }

    setAiGenerating(true);
    setAiError(null);
    setAiSuccessMsg(null);

    try {
      // Call the Gemini API via standard SDK logic or simple client-side fetch proxy.
      // Standard client fetch to the Gemini endpoints in standard REST to avoid module conflicts
      const promptText = `Please create ${aiCount} useful flashcards about: "${aiTopic}".
Each flashcard must contain an English front side (word, sentence, or question) and a Persian back side (perfect translation, meaning, and simple explanation).
Return the result strictly as a valid JSON array, with no other text, wrapping, markdown blocks or characters.
The JSON format must be exactly:
[
  {
    "front": "English term or phrase",
    "back": "Persian translation and details",
    "tags": ["travel", "vocabulary"]
  }
]`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${keyToUse}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      });

      if (!response.ok) {
        throw new Error(`خطا در ارتباط با سرور هوش مصنوعی: ${response.statusText}`);
      }

      const resData = await response.json();
      const generatedText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!generatedText) {
        throw new Error("پاسخی از هوش مصنوعی دریافت نشد.");
      }

      // Parse JSON
      const parsedCards = JSON.parse(generatedText.trim());
      
      if (!Array.isArray(parsedCards)) {
        throw new Error("ساختار پاسخ بازگردانده شده توسط هوش مصنوعی معتبر نیست.");
      }

      // Insert cards
      const newGeneratedCards: Card[] = parsedCards.map((aiCard: any, index: number) => ({
        id: `card-ai-${Date.now()}-${index}`,
        deckId: targetDeckId,
        front: aiCard.front || 'محتوای خالی',
        back: aiCard.back || 'معنی خالی',
        status: 'new',
        difficulty: 'medium',
        interval: 0,
        easeFactor: 2.5,
        repetitions: 0,
        nextReviewDate: new Date().toISOString(),
        createdDate: new Date().toISOString(),
        tags: Array.isArray(aiCard.tags) ? aiCard.tags : ['تولید_شده_با_AI']
      }));

      setCards(prev => [...prev, ...newGeneratedCards]);
      setAiSuccessMsg(`تعداد ${newGeneratedCards.length} کارت هوشمند با موفقیت توسط هوش مصنوعی ساخته و به دسته بندی افزوده شد!`);
      setAiTopic('');
      playSound('complete', settings.soundEnabled);
    } catch (err: any) {
      console.error(err);
      setAiError(`خطا در تولید کارت: ${err.message || 'خطای غیرمنتظره در ارتباط با مدل Gemini'}`);
    } finally {
      setAiGenerating(false);
    }
  };

  // --- Export / Import Backup JSON ---
  const handleExportBackup = () => {
    playSound('click', settings.soundEnabled);
    const backupData = {
      decks,
      cards,
      progress,
      settings
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `anki_classic_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;

    fileReader.readAsText(files[0], "UTF-8");
    fileReader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.decks && imported.cards) {
          setDecks(imported.decks);
          setCards(imported.cards);
          if (imported.progress) setProgress(imported.progress);
          if (imported.settings) setSettings(imported.settings);
          playSound('complete', settings.soundEnabled);
          alert("فایل پشتیبان با موفقیت بازیابی شد!");
        } else {
          alert("ساختار فایل پشتیبان معتبر نیست.");
        }
      } catch (err) {
        alert("خطا در بارگذاری و تجزیه فایل پشتیبان.");
      }
    };
  };

  // --- Calculate stats helper per deck ---
  const getDeckStats = (deckId: string) => {
    const deckCards = cards.filter(c => c.deckId === deckId);
    const total = deckCards.length;
    const due = deckCards.filter(c => {
      const reviewDate = new Date(c.nextReviewDate);
      return reviewDate <= new Date() || c.repetitions === 0;
    }).length;
    
    const graduated = deckCards.filter(c => c.status === 'graduated').length;
    const learning = deckCards.filter(c => c.status === 'learning').length;
    const isNew = deckCards.filter(c => c.status === 'new').length;

    return { total, due, graduated, learning, newCount: isNew };
  };

  // --- SVG Chart Variables ---
  const studiedToday = progress.find(p => p.date === getTodayDateString())?.studiedCount || 0;
  const targetPercentage = Math.min(100, Math.round((studiedToday / settings.dailyGoal) * 100));
  const activeStreak = calculateStreak();

  // Color mappings based on deck configuration
  const getColorClasses = (color: string) => {
    switch (color) {
      case 'amber':
        return {
          bg: 'bg-amber-950/45',
          border: 'border-amber-500/30',
          text: 'text-amber-400',
          textLight: 'text-amber-200/90',
          badge: 'bg-amber-400/10 text-amber-300',
          button: 'bg-amber-600 hover:bg-amber-500 text-stone-900',
          hoverBg: 'hover:bg-amber-950/70'
        };
      case 'emerald':
        return {
          bg: 'bg-emerald-950/45',
          border: 'border-emerald-500/30',
          text: 'text-emerald-400',
          textLight: 'text-emerald-200/90',
          badge: 'bg-emerald-400/10 text-emerald-300',
          button: 'bg-emerald-600 hover:bg-emerald-500 text-stone-900',
          hoverBg: 'hover:bg-emerald-950/70'
        };
      case 'rose':
        return {
          bg: 'bg-rose-950/45',
          border: 'border-rose-500/30',
          text: 'text-rose-400',
          textLight: 'text-rose-200/90',
          badge: 'bg-rose-400/10 text-rose-300',
          button: 'bg-rose-600 hover:bg-rose-500 text-stone-900',
          hoverBg: 'hover:bg-rose-950/70'
        };
      case 'indigo':
        return {
          bg: 'bg-indigo-950/45',
          border: 'border-indigo-500/30',
          text: 'text-indigo-400',
          textLight: 'text-indigo-200/90',
          badge: 'bg-indigo-400/10 text-indigo-300',
          button: 'bg-indigo-600 hover:bg-indigo-500 text-stone-900',
          hoverBg: 'hover:bg-indigo-950/70'
        };
      default:
        return {
          bg: 'bg-stone-900/50',
          border: 'border-stone-500/25',
          text: 'text-amber-500',
          textLight: 'text-stone-300',
          badge: 'bg-stone-500/10 text-stone-300',
          button: 'bg-amber-600 hover:bg-amber-500 text-stone-900',
          hoverBg: 'hover:bg-stone-900/80'
        };
    }
  };

  // Render correct Lucide Icon dynamically
  const renderDeckIcon = (iconName: string, className: string) => {
    switch (iconName) {
      case 'languages': return <Languages className={className} />;
      case 'book': return <BookOpen className={className} />;
      case 'code': return <FileText className={className} />;
      case 'award': return <Award className={className} />;
      default: return <Layers className={className} />;
    }
  };

  // Clean, dark theme styles based on selected settings
  const getThemeBackground = () => {
    if (settings.theme === 'sepia') return 'bg-[#1b1713] text-[#f4edd2]';
    if (settings.theme === 'obsidian') return 'bg-[#0b0c10] text-[#c5c6c7]';
    return 'bg-[#12141c] text-[#d1d5db]'; // Default slate dark
  };

  const getThemePanel = () => {
    if (settings.theme === 'sepia') return 'bg-[#28211b] border-[#3e342a]';
    if (settings.theme === 'obsidian') return 'bg-[#1f2833] border-[#2f3c4d]';
    return 'bg-[#1a1d26] border-[#292e3e]'; // Default slate dark
  };

  const getThemeBorder = () => {
    if (settings.theme === 'sepia') return 'border-[#3e342a]';
    if (settings.theme === 'obsidian') return 'border-[#2f3c4d]';
    return 'border-[#292e3e]';
  };

  return (
    <div id="app-root" className={`min-h-screen ${getThemeBackground()} font-sans transition-all duration-300 pb-12 overflow-x-hidden antialiased`}>
      
      {/* ==========================================
          HEADER / NAVBAR
          ========================================== */}
      <header className={`border-b ${getThemeBorder()} ${getThemePanel()} py-4 px-6 sticky top-0 z-40 transition-colors`}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-inner">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white font-serif">جعبه لایتنر کلاسیک</h1>
              <p className="text-xs text-stone-400 hidden sm:block font-mono">طراحی اصیل، یادگیری عمیق و هوشمند</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Active Streak Indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900/80 border border-amber-500/20 text-amber-500 text-xs font-bold" title="روزهای متوالی مطالعه">
              <Flame className="w-4 h-4 fill-amber-500" />
              <span>{activeStreak} روز</span>
            </div>

            {/* Quick Stats Indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900/80 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>هدف امروز: {studiedToday}/{settings.dailyGoal}</span>
            </div>

            {/* Main Navigation Actions */}
            {activeScreen !== 'start' && (
              <button 
                onClick={() => {
                  playSound('click', settings.soundEnabled);
                  setActiveScreen('start');
                }} 
                className="flex items-center gap-1 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 border border-stone-700 rounded-lg text-stone-300 text-xs transition-colors"
                id="btn-nav-back"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>برگشت به خانه</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6">

        {/* ==========================================
            SCREEN 1: START SCREEN (HOME)
            ========================================== */}
        {activeScreen === 'start' && (
          <div className="space-y-6 fade-in animate-duration-300">
            
            {/* Top Greeting & Persian Calendar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-6 rounded-2xl bg-gradient-to-l from-stone-950 via-stone-900 to-stone-950 border border-stone-800/80 gap-4 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">خوش آمدید، زبان‌آموز گرامی</h2>
                <p className="text-sm text-stone-400">{getPersianDateStr()}</p>
                <p className="text-xs text-stone-500 font-mono">آخرین هماهنگ‌سازی محلی: چند ثانیه پیش</p>
              </div>
              
              <div className="flex items-center gap-3">
                {/* SVG Progress Circle */}
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="32" cy="32" r="28" className="stroke-stone-800" strokeWidth="4" fill="transparent" />
                    <circle cx="32" cy="32" r="28" className="stroke-amber-500 transition-all duration-500" strokeWidth="4" fill="transparent"
                      strokeDasharray={2 * Math.PI * 28}
                      strokeDashoffset={2 * Math.PI * 28 * (1 - targetPercentage / 100)}
                    />
                  </svg>
                  <span className="absolute text-xs font-bold text-amber-500 font-mono">{targetPercentage}%</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-300">پیشرفت روزانه</h4>
                  <p className="text-xs text-stone-400">تا تحقق هدف روزانه: {Math.max(0, settings.dailyGoal - studiedToday)} کارت</p>
                </div>
              </div>
            </div>

            {/* Home Screen Symmetrical Grid Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="home-actions-grid">
              
              <button 
                onClick={() => {
                  playSound('click', settings.soundEnabled);
                  setActiveScreen('add-deck');
                }}
                className={`flex items-center justify-between p-4 rounded-xl ${getThemePanel()} hover:border-amber-500/40 border transition-all text-right group shadow-lg`}
                id="btn-add-deck"
              >
                <div className="space-y-1">
                  <span className="text-amber-400 text-sm font-bold group-hover:underline">➕ افزودن دسته‌بندی جدید</span>
                  <p className="text-xs text-stone-400">ساخت یک جعبه فلش‌کارت لایتنر اختصاصی</p>
                </div>
                <FolderPlus className="w-5 h-5 text-amber-400/80 group-hover:scale-110 transition-transform" />
              </button>

              <button 
                onClick={() => {
                  playSound('click', settings.soundEnabled);
                  setActiveScreen('settings');
                }}
                className={`flex items-center justify-between p-4 rounded-xl ${getThemePanel()} hover:border-indigo-500/40 border transition-all text-right group shadow-lg`}
                id="btn-settings"
              >
                <div className="space-y-1">
                  <span className="text-indigo-400 text-sm font-bold group-hover:underline">⚙️ تنظیمات جعبه</span>
                  <p className="text-xs text-stone-400">سفارشی‌سازی صدا، گوینده، تم و اهداف</p>
                </div>
                <Sliders className="w-5 h-5 text-indigo-400/80 group-hover:scale-110 transition-transform" />
              </button>

              <div className={`flex flex-col p-4 rounded-xl ${getThemePanel()} border text-right shadow-lg space-y-2`}>
                <div className="flex items-center justify-between">
                  <span className="text-stone-300 text-xs font-bold">📊 خلاصه کل کارت‌ها</span>
                  <Activity className="w-4 h-4 text-stone-500" />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-1 rounded bg-stone-900/50 border border-stone-800">
                    <div className="text-amber-500 text-xs font-bold font-mono">{cards.length}</div>
                    <div className="text-[10px] text-stone-400">کل</div>
                  </div>
                  <div className="p-1 rounded bg-stone-900/50 border border-stone-800">
                    <div className="text-emerald-500 text-xs font-bold font-mono">
                      {cards.filter(c => c.status === 'graduated').length}
                    </div>
                    <div className="text-[10px] text-stone-400">فارغ</div>
                  </div>
                  <div className="p-1 rounded bg-stone-900/50 border border-stone-800">
                    <div className="text-indigo-500 text-xs font-bold font-mono">
                      {cards.filter(c => {
                        const reviewDate = new Date(c.nextReviewDate);
                        return reviewDate <= new Date() || c.repetitions === 0;
                      }).length}
                    </div>
                    <div className="text-[10px] text-stone-400">منتظر</div>
                  </div>
                </div>
              </div>

            </div>

            {/* --- DAILY GOAL GRAPH / CHART (Requirement #2) --- */}
            <div className={`p-6 rounded-2xl ${getThemePanel()} border shadow-2xl space-y-4`}>
              <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-amber-500" />
                  <h3 className="text-md font-bold text-white">نمودار هدف روزانه و فعالیت ۷ روز گذشته</h3>
                </div>
                <span className="text-xs text-stone-400 font-mono">هدف روزانه: {settings.dailyGoal} کارت</span>
              </div>

              {/* Responsive SVG Bar Chart */}
              <div className="w-full overflow-x-auto">
                <div className="min-w-[500px] h-48 relative px-2">
                  <svg className="w-full h-full" viewBox="0 0 600 180">
                    {/* Background Grid Lines */}
                    <line x1="40" y1="140" x2="580" y2="140" stroke="#2c303d" strokeWidth="1" />
                    <line x1="40" y1="90" x2="580" y2="90" stroke="#2c303d" strokeWidth="1" strokeDasharray="4 4" />
                    <line x1="40" y1="40" x2="580" y2="40" stroke="#2c303d" strokeWidth="1" strokeDasharray="4 4" />
                    
                    {/* Goal Line Indicator */}
                    {(() => {
                      const maxVal = Math.max(...progress.map(p => p.studiedCount), settings.dailyGoal, 10);
                      const goalY = 140 - (settings.dailyGoal / maxVal) * 100;
                      return (
                        <>
                          <line x1="40" y1={goalY} x2="580" y2={goalY} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3" />
                          <text x="585" y={goalY + 4} fill="#f59e0b" fontSize="9" textAnchor="start" fontFamily="monospace">هدف</text>
                        </>
                      );
                    })()}

                    {/* Left Axis Labels */}
                    <text x="30" y="144" fill="#6b7280" fontSize="10" textAnchor="end" fontFamily="monospace">0</text>
                    <text x="30" y="94" fill="#6b7280" fontSize="10" textAnchor="end" fontFamily="monospace">
                      {Math.round(Math.max(...progress.map(p => p.studiedCount), settings.dailyGoal) / 2)}
                    </text>
                    <text x="30" y="44" fill="#6b7280" fontSize="10" textAnchor="end" fontFamily="monospace">
                      {Math.max(...progress.map(p => p.studiedCount), settings.dailyGoal)}
                    </text>

                    {/* Dynamic Bars mapping 7 days progress */}
                    {progress.map((item, index) => {
                      const maxVal = Math.max(...progress.map(p => p.studiedCount), settings.dailyGoal, 10);
                      const barWidth = 36;
                      const spacing = 75;
                      const startX = 65 + index * spacing;
                      const barHeight = (item.studiedCount / maxVal) * 100;
                      const barY = 140 - barHeight;

                      // Elegant date formatting
                      const dateObj = new Date(item.date);
                      const labelDay = dateObj.toLocaleDateString('fa-IR', { weekday: 'narrow' });
                      const labelDate = dateObj.toLocaleDateString('fa-IR', { month: 'numeric', day: 'numeric' });

                      // Bar hover / interactive info (symmetrical visual design)
                      const isToday = item.date === getTodayDateString();

                      return (
                        <g key={item.date} className="cursor-pointer group">
                          {/* Invisible taller hover capture box */}
                          <rect x={startX - 10} y="10" width={barWidth + 20} height="140" fill="transparent" />
                          
                          {/* Back glow for active bar */}
                          {isToday && (
                            <rect x={startX} y={barY} width={barWidth} height={barHeight} fill="rgba(245, 158, 11, 0.05)" rx="4" />
                          )}

                          {/* Base Bar */}
                          <rect 
                            x={startX} 
                            y={barY} 
                            width={barWidth} 
                            height={barHeight} 
                            fill={isToday ? 'url(#amberGrad)' : 'url(#stoneGrad)'} 
                            stroke={isToday ? '#f59e0b' : '#4b5563'} 
                            strokeWidth="1"
                            rx="4"
                            className="transition-all duration-300 group-hover:brightness-125"
                          />

                          {/* studiedCount Label */}
                          <text 
                            x={startX + barWidth / 2} 
                            y={barY - 6} 
                            fill={isToday ? '#f59e0b' : '#9ca3af'} 
                            fontSize="10" 
                            fontWeight="bold"
                            textAnchor="middle"
                            fontFamily="monospace"
                          >
                            {item.studiedCount}
                          </text>

                          {/* X-Axis Day and Date Label */}
                          <text x={startX + barWidth / 2} y="156" fill={isToday ? '#f59e0b' : '#9ca3af'} fontSize="10" fontWeight={isToday ? 'bold' : 'normal'} textAnchor="middle">
                            {labelDay}
                          </text>
                          <text x={startX + barWidth / 2} y="170" fill="#6b7280" fontSize="8" textAnchor="middle" fontFamily="monospace">
                            {labelDate}
                          </text>
                        </g>
                      );
                    })}

                    {/* Gradients templates */}
                    <defs>
                      <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#d97706" />
                        <stop offset="100%" stopColor="#78350f" />
                      </linearGradient>
                      <linearGradient id="stoneGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4b5563" />
                        <stop offset="100%" stopColor="#1f2937" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              {/* Motivational Insight box */}
              <div className="p-3 bg-stone-900/60 rounded-xl border border-stone-800 text-xs text-stone-400 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-500 shrink-0" />
                <p>
                  {studiedToday >= settings.dailyGoal 
                    ? "آفرین! شما هدف مطالعه امروز خود را با موفقیت کامل کرده‌اید. ثبات قدم راز اصلی لایتنر است."
                    : `برای دستیابی به هدف امروز، نیاز به مطالعه ${settings.dailyGoal - studiedToday} کارت دیگر دارید. مسیر یادگیری را متوقف نکنید.`}
                </p>
              </div>
            </div>

            {/* Decks Category List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white font-serif">دسته بندی‌های فعال جعبه لایتنر</h3>
                <span className="text-xs text-stone-400 font-mono">تعداد: {decks.length} دسته</span>
              </div>

              {decks.length === 0 ? (
                <div className="p-12 text-center rounded-2xl border border-dashed border-stone-800 bg-stone-900/20 text-stone-500">
                  <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p className="text-sm">هیچ دسته بندی وجود ندارد. یکی بسازید!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="decks-container">
                  {decks.map(deck => {
                    const stats = getDeckStats(deck.id);
                    const colors = getColorClasses(deck.color);
                    
                    return (
                      <div 
                        key={deck.id} 
                        className={`p-5 rounded-2xl ${getThemePanel()} border ${colors.border} flex flex-col justify-between hover:shadow-xl transition-all duration-300 relative group overflow-hidden`}
                      >
                        {/* Elegant background color accents */}
                        <div className={`absolute -right-12 -top-12 w-32 h-32 ${colors.bg} rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500`}></div>

                        <div className="space-y-3 z-10">
                          <div className="flex items-center justify-between">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono ${colors.badge} border ${colors.border}`}>
                              {renderDeckIcon(deck.icon, "w-3.5 h-3.5 inline-block ml-1")}
                              {deck.name}
                            </span>

                            {/* Deck settings / detail dropdown */}
                            <button 
                              onClick={() => {
                                playSound('click', settings.soundEnabled);
                                setSelectedDeckId(deck.id);
                                setActiveScreen('deck-detail');
                              }}
                              className="p-1.5 hover:bg-stone-800 rounded-lg border border-stone-800 text-stone-400 hover:text-white transition-all text-xs flex items-center gap-1"
                              title="مدیریت کارت‌ها"
                            >
                              <Search className="w-3.5 h-3.5" />
                              <span>مدیریت</span>
                            </button>
                          </div>

                          <h4 className="text-md font-bold text-white font-serif group-hover:text-amber-400 transition-colors">{deck.name}</h4>
                          <p className="text-xs text-stone-400 leading-relaxed min-h-[32px] line-clamp-2">{deck.description}</p>
                        </div>

                        {/* Deck Stats & Action Buttons */}
                        <div className="mt-4 pt-4 border-t border-stone-800/80 grid grid-cols-2 items-center gap-2 z-10">
                          
                          {/* Inner Cards Progress */}
                          <div className="flex flex-col gap-1 text-right">
                            <span className="text-[10px] text-stone-500">وضعیت آمادگی مطالعه:</span>
                            <div className="flex gap-2">
                              <span className="text-amber-500 text-xs font-bold font-mono" title="کارت‌های منتظر تکرار">
                                {stats.due} منتظر
                              </span>
                              <span className="text-stone-500 text-xs font-mono">/</span>
                              <span className="text-stone-400 text-xs font-mono" title="کل کارت‌های دسته بندی">
                                {stats.total} کارت
                              </span>
                            </div>
                          </div>

                          {/* Quick Study CTA */}
                          <button
                            onClick={() => startStudySession(deck.id)}
                            className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer ${colors.button}`}
                            id={`btn-study-deck-${deck.id}`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>شروع مطالعه</span>
                            {stats.due > 0 && (
                              <span className="bg-stone-900/30 text-stone-900 text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono">
                                {stats.due}
                              </span>
                            )}
                          </button>

                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* --- EXQUISITE BONUS: AI QUICK START PANEL --- */}
            <div className={`p-6 rounded-2xl bg-stone-950 border border-stone-800/80 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6`}>
              <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="space-y-2 text-right">
                <div className="flex items-center gap-2 text-purple-400 text-sm font-bold">
                  <Sparkles className="w-4 h-4" />
                  <span>سازنده کارت هوشمند با هوش مصنوعی (Gemini)</span>
                </div>
                <h4 className="text-md font-bold text-white font-serif">ایجاد فلش کارت‌های اختصاصی در کسری از ثانیه</h4>
                <p className="text-xs text-stone-400 max-w-lg leading-relaxed">
                  کافی است موضوع دلخواه خود (مثل: "اصطلاحات سفر" یا "توابع آرایه جاوا اسکریپت") را تایپ کنید تا هوش مصنوعی دوقلو کارت‌های آماده به همراه معانی دقیق فارسی در جعبه لایتنر شما بسازد.
                </p>
              </div>
              <button
                onClick={() => {
                  playSound('click', settings.soundEnabled);
                  setActiveScreen('add-card');
                }}
                className="px-5 py-3 bg-gradient-to-l from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg transition-all flex items-center gap-2 shrink-0 group"
              >
                <span>تولید کارت با AI</span>
                <ChevronRight className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </button>
            </div>

          </div>
        )}

        {/* ==========================================
            SCREEN 2: STUDY SESSION VIEW (ANQI FLIP)
            ========================================== */}
        {activeScreen === 'study' && selectedDeckId && (
          <div className="space-y-6 fade-in animate-duration-300">
            
            {/* Session Progress Header */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-stone-900/80 border border-stone-800">
              <button 
                onClick={() => {
                  if (confirm("آیا می‌خواهید از این جلسه مطالعه خارج شوید؟ پیشرفت‌های تا الان ذخیره شده‌اند.")) {
                    playSound('click', settings.soundEnabled);
                    setActiveScreen('start');
                  }
                }}
                className="text-xs text-stone-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>انصراف و خروج</span>
              </button>

              <div className="text-center">
                <span className="text-xs text-stone-400 font-mono">
                  کارت {currentStudyIdx + 1} از {studyCards.length}
                </span>
                <div className="w-32 bg-stone-800 h-1.5 rounded-full overflow-hidden mt-1 mx-auto border border-stone-700">
                  <div 
                    className="bg-amber-500 h-full transition-all duration-300"
                    style={{ width: `${((currentStudyIdx + 1) / studyCards.length) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex gap-2">
                <span className="text-xs text-stone-500 font-mono">آموزش دیده امروز: {sessionStats.studied}</span>
              </div>
            </div>

            {/* Core Study Box Screen */}
            {!studySessionCompleted ? (
              <div className="space-y-6">
                
                {/* Visual Instructions */}
                <p className="text-xs text-stone-400 text-center animate-pulse">
                  {isFlipped 
                    ? "پشت کارت را مشاهده می‌کنید. سطح دشواری یادگیری آن را از دکمه‌های زیر انتخاب کنید:" 
                    : "برای چرخاندن و مشاهده پاسخ، روی کارت کلیک کنید:"}
                </p>

                {/* 3D DOUBLE-SIDED FLIP CARD (Requirement #1 & #3) */}
                <div 
                  className="w-full max-w-lg mx-auto h-80 cursor-pointer perspective"
                  onClick={handleFlipCard}
                  id="anki-flashcard"
                >
                  <div 
                    ref={cardRef}
                    className={`relative w-full h-full duration-500 transform-style transition-transform ${isFlipped ? 'rotate-y-180' : ''} ${isCardLeaving ? '-translate-x-150 opacity-0' : ''}`}
                    style={{ 
                      perspective: '1000px',
                      transformStyle: 'preserve-3d'
                    }}
                  >
                    
                    {/* FRONT SIDE (Question) */}
                    <div 
                      className={`absolute inset-0 rounded-2xl border-2 border-stone-800 flex flex-col justify-between p-8 text-center shadow-2xl backface-hidden transition-colors ${
                        settings.theme === 'sepia' 
                          ? 'bg-[#211b15]' 
                          : settings.theme === 'obsidian' 
                            ? 'bg-[#0e1111]' 
                            : 'bg-[#15171e]'
                      }`}
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <div className="flex justify-between items-center text-xs text-stone-500 font-mono">
                        <span>رو کارت (سوال)</span>
                        <div className="flex gap-1">
                          {studyCards[currentStudyIdx]?.tags.map(t => (
                            <span key={t} className="px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-stone-400 text-[10px]">{t}</span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {/* Display typography as requested in design rules */}
                        <p className="text-2xl font-semibold text-white tracking-wide leading-relaxed font-serif break-words">
                          {studyCards[currentStudyIdx]?.front}
                        </p>
                      </div>

                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation(); // Avoid flipping when pronouncing
                            speakText(studyCards[currentStudyIdx].front, settings.voiceName);
                          }}
                          className="p-2 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 rounded-full text-stone-400 hover:text-white transition-all shadow-md group"
                          title="تلفظ صوتی کلمه"
                        >
                          <Volume2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        </button>
                        <span className="text-[10px] text-stone-500">برای تلفظ کلیک کنید</span>
                      </div>
                    </div>

                    {/* BACK SIDE (Answer) */}
                    <div 
                      className={`absolute inset-0 rounded-2xl border-2 border-amber-500/30 flex flex-col justify-between p-8 text-center shadow-2xl rotate-y-180 backface-hidden transition-colors ${
                        settings.theme === 'sepia' 
                          ? 'bg-[#2e261d]' 
                          : settings.theme === 'obsidian' 
                            ? 'bg-[#1c2229]' 
                            : 'bg-[#1c1f2b]'
                      }`}
                      style={{ 
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)'
                      }}
                    >
                      <div className="flex justify-between items-center text-xs text-amber-500/80 font-mono">
                        <span>پشت کارت (پاسخ لایتنر)</span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px]">آمادگی تکرار</span>
                      </div>

                      <div className="space-y-4">
                        <p className="text-xl font-medium text-amber-200 leading-relaxed break-words font-serif">
                          {studyCards[currentStudyIdx]?.back}
                        </p>
                      </div>

                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(studyCards[currentStudyIdx].back, settings.voiceName);
                          }}
                          className="p-2 bg-stone-900/80 hover:bg-stone-800 border border-stone-800 rounded-full text-amber-500/70 hover:text-amber-400 transition-all shadow-md"
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                        <span className="text-[10px] text-stone-500">تلفظ فارسی/انگلیسی</span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Rating choices beneath the card (Requirement #1 & #3) */}
                <div 
                  className={`max-w-xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 transition-all duration-300 ${isFlipped ? 'opacity-100 translate-y-0' : 'opacity-30 pointer-events-none translate-y-4'}`}
                  id="rating-buttons-container"
                >
                  
                  {/* Option 1: Very Hard */}
                  <button
                    onClick={() => handleDifficultySelection('very_hard')}
                    className="p-3 bg-red-950/40 hover:bg-red-950/80 border border-red-500/30 hover:border-red-500 rounded-xl text-red-300 transition-all text-center flex flex-col justify-center items-center gap-1 relative group cursor-pointer"
                  >
                    <span className="text-xs text-red-500 font-bold">خیلی سخت</span>
                    <span className="text-[9px] text-red-400/70 font-mono">تکرار مجدد امروز</span>
                  </button>

                  {/* Option 2: Hard */}
                  <button
                    onClick={() => handleDifficultySelection('hard')}
                    className="p-3 bg-orange-950/40 hover:bg-orange-950/80 border border-orange-500/30 hover:border-orange-500 rounded-xl text-orange-300 transition-all text-center flex flex-col justify-center items-center gap-1 relative group cursor-pointer"
                  >
                    <span className="text-xs text-orange-500 font-bold">سخت</span>
                    <span className="text-[9px] text-orange-400/70 font-mono">تکرار فردا</span>
                  </button>

                  {/* Option 3: Medium */}
                  <button
                    onClick={() => handleDifficultySelection('medium')}
                    className="p-3 bg-amber-950/40 hover:bg-amber-950/80 border border-amber-500/30 hover:border-amber-500 rounded-xl text-amber-300 transition-all text-center flex flex-col justify-center items-center gap-1 relative group cursor-pointer"
                  >
                    <span className="text-xs text-amber-500 font-bold">متوسط</span>
                    <span className="text-[9px] text-amber-400/70 font-mono">۴ روز بعد</span>
                  </button>

                  {/* Option 4: Easy */}
                  <button
                    onClick={() => handleDifficultySelection('easy')}
                    className="p-3 bg-emerald-950/40 hover:bg-emerald-950/80 border border-emerald-500/30 hover:border-emerald-500 rounded-xl text-emerald-300 transition-all text-center flex flex-col justify-center items-center gap-1 relative group cursor-pointer"
                  >
                    <span className="text-xs text-emerald-500 font-bold">آسان</span>
                    <span className="text-[9px] text-emerald-400/70 font-mono">۶ روز بعد</span>
                  </button>

                </div>

              </div>
            ) : (
              /* Study Completion Screen */
              <div className={`p-8 rounded-2xl ${getThemePanel()} border border-stone-800 text-center space-y-6 max-w-lg mx-auto shadow-2xl fade-in animate-duration-300`}>
                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 mx-auto">
                  <Award className="w-8 h-8" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white font-serif">آفرین! جلسه تکرار لایتنر به پایان رسید</h3>
                  <p className="text-sm text-stone-400">تمام کارت‌های این دسته بندی برای امروز با موفقیت مرور و زمان‌بندی شدند.</p>
                </div>

                <div className="p-4 bg-stone-900/80 rounded-xl border border-stone-800 space-y-3">
                  <h4 className="text-xs font-bold text-stone-300 border-b border-stone-800 pb-2">گزارش عملکرد تکرار امشب</h4>
                  <div className="grid grid-cols-2 gap-3 text-right text-xs">
                    <div className="text-stone-400">کارت‌های مرور شده: <span className="font-mono text-white float-left">{sessionStats.studied}</span></div>
                    <div className="text-emerald-400">آسان تشخیص داده شد: <span className="font-mono text-white float-left">{sessionStats.easy}</span></div>
                    <div className="text-amber-400">متوسط تشخیص داده شد: <span className="font-mono text-white float-left">{sessionStats.medium}</span></div>
                    <div className="text-orange-400">سخت تشخیص داده شد: <span className="font-mono text-white float-left">{sessionStats.hard}</span></div>
                    <div className="text-red-400">خیلی سخت تشخیص داده شد: <span className="font-mono text-white float-left">{sessionStats.veryHard}</span></div>
                  </div>
                </div>

                <div className="flex gap-3 justify-center">
                  <button 
                    onClick={() => {
                      playSound('click', settings.soundEnabled);
                      setActiveScreen('start');
                    }}
                    className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs transition-all"
                  >
                    برگشت به خانه
                  </button>
                  <button 
                    onClick={() => {
                      playSound('click', settings.soundEnabled);
                      startStudySession(selectedDeckId);
                    }}
                    className="px-6 py-2.5 bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 rounded-xl text-xs transition-all flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>تکرار مجدد همین دسته</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ==========================================
            SCREEN 3: ADD DECK / CATEGORY
            ========================================== */}
        {activeScreen === 'add-deck' && (
          <div className="max-w-lg mx-auto space-y-6 fade-in animate-duration-300">
            <div className="flex items-center gap-2 border-b border-stone-800 pb-3">
              <FolderPlus className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-bold text-white font-serif">افزودن دسته‌بندی جدید (جعبه لایتنر)</h3>
            </div>

            <form onSubmit={handleCreateDeck} className={`p-6 rounded-2xl ${getThemePanel()} border space-y-4 shadow-xl`}>
              <div className="space-y-1">
                <label className="text-xs text-stone-400 block font-bold">نام دسته‌بندی (مثال: مکالمه پیشرفته)</label>
                <input 
                  type="text" 
                  value={newDeckName}
                  onChange={(e) => setNewDeckName(e.target.value)}
                  placeholder="موضوع یادگیری خود را بنویسید..." 
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-stone-400 block font-bold">توضیح کوتاه</label>
                <textarea 
                  value={newDeckDesc}
                  onChange={(e) => setNewDeckDesc(e.target.value)}
                  placeholder="این دسته قرار است چه موضوعی را به حافظه بلند مدت بفرستد..." 
                  className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all h-20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-stone-400 block font-bold">رنگ تم دسته بندی</label>
                  <select 
                    value={newDeckColor}
                    onChange={(e) => setNewDeckColor(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                  >
                    <option value="amber">طلایی کلاسیک</option>
                    <option value="emerald">سبز خزه‌ای</option>
                    <option value="rose">شرابی تیره</option>
                    <option value="indigo">نیلی سلطنتی</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-stone-400 block font-bold">آیکون شاخص</label>
                  <select 
                    value={newDeckIcon}
                    onChange={(e) => setNewDeckIcon(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                  >
                    <option value="languages">ترجمه و زبان</option>
                    <option value="book">مطالعه عمومی</option>
                    <option value="code">برنامه‌نویسی</option>
                    <option value="layers">پیش‌فرض چندلایه</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="submit" 
                  className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs transition-all shadow-md"
                >
                  ایجاد دسته‌بندی جدید
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    playSound('click', settings.soundEnabled);
                    setActiveScreen('start');
                  }}
                  className="w-1/2 py-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-400 rounded-xl text-xs transition-all"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==========================================
            SCREEN 4: ADD CARD SCREEN & AI GENERATOR
            ========================================== */}
        {activeScreen === 'add-card' && (
          <div className="space-y-6 fade-in animate-duration-300">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold text-white font-serif">افزودن کارت به لایتنر / تولید هوشمند کارت</h3>
              </div>
              <span className="text-xs text-stone-400">مرور کل کارت‌ها: {cards.length} عددی</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Box 1: Manual Card Creation Form */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-stone-300">🖊️ افزودن کارت به روش دستی</h4>
                
                <form onSubmit={handleCreateCard} className={`p-5 rounded-2xl ${getThemePanel()} border space-y-3.5 shadow-lg`}>
                  <div className="space-y-1">
                    <label className="text-xs text-stone-400 block font-bold">دسته بندی هدف</label>
                    <select 
                      value={targetDeckId}
                      onChange={(e) => setTargetDeckId(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                      required
                    >
                      <option value="">انتخاب دسته بندی...</option>
                      {decks.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-stone-400 block font-bold">روی کارت (کلمه، عبارت یا سوال)</label>
                    <input 
                      type="text" 
                      value={newCardFront}
                      onChange={(e) => setNewCardFront(e.target.value)}
                      placeholder="مثال: Bite the bullet" 
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-2 text-xs text-white focus:outline-none transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-stone-400 block font-bold">پشت کارت (معنی، ترجمه یا فرمول)</label>
                    <textarea 
                      value={newCardBack}
                      onChange={(e) => setNewCardBack(e.target.value)}
                      placeholder="معنی دقیق را همراه با مثال کاربردی بنویسید..." 
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-2 text-xs text-white focus:outline-none transition-all h-20 resize-none"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-stone-400 block font-bold">برچسب‌ها / برچسب مجزا با کاما (کاما جدا کننده است)</label>
                    <input 
                      type="text" 
                      value={newCardTags}
                      onChange={(e) => setNewCardTags(e.target.value)}
                      placeholder="مثال: اصطلاحات, توریستی" 
                      className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl px-4 py-2 text-xs text-white focus:outline-none transition-all"
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs transition-all shadow-md"
                  >
                    ذخیره کارت جدید در لایتنر
                  </button>
                </form>
              </div>

              {/* Box 2: GEMINI AI POWERED SMART CARD GENERATOR (Requirement Authority extra features) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <h4 className="text-sm font-bold text-stone-300">تولید خودکار کارت با هوش مصنوعی</h4>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-950/20 via-stone-900 to-indigo-950/20 border border-purple-500/20 space-y-3.5 shadow-lg">
                  <p className="text-xs text-stone-400 leading-relaxed">
                    متن یا موضوع دلخواهتان را بنویسید (مثال: "شغل‌ها به انگلیسی" یا "اصطلاحات پزشکی")؛ هوش مصنوعی کارت‌های تعاملی دو وجهی استاندارد همراه با ترجمه تولید و آماده تکرار می‌کند.
                  </p>

                  <div className="space-y-1">
                    <label className="text-xs text-purple-400 block font-bold">موضوع تولید کارت چیست؟</label>
                    <input 
                      type="text" 
                      value={aiTopic}
                      onChange={(e) => setAiTopic(e.target.value)}
                      placeholder="مثال: لغات انگلیسی مرتبط با خرید لباس" 
                      className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 rounded-xl px-4 py-2 text-xs text-white focus:outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-stone-400 block font-bold">دسته بندی مقصد</label>
                      <select 
                        value={targetDeckId}
                        onChange={(e) => setTargetDeckId(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                      >
                        <option value="">انتخاب دسته...</option>
                        {decks.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-stone-400 block font-bold">تعداد کارت‌های درخواستی</label>
                      <select 
                        value={aiCount}
                        onChange={(e) => setAiCount(Number(e.target.value))}
                        className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                      >
                        <option value="3">۳ کارت هوشمند</option>
                        <option value="5">۵ کارت هوشمند</option>
                        <option value="10">۱۰ کارت هوشمند</option>
                      </select>
                    </div>
                  </div>

                  {aiError && (
                    <div className="p-3 bg-red-950/45 border border-red-500/25 rounded-xl text-[10px] text-red-300 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                      <span>{aiError}</span>
                    </div>
                  )}

                  <button 
                    type="button" 
                    onClick={handleGenerateCardsAI}
                    disabled={aiGenerating}
                    className="w-full py-2.5 bg-gradient-to-l from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {aiGenerating ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>در حال تولید کارت‌ها با هوش مصنوعی...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>شروع تولید کارت هوشمند با AI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>

            {/* Notification/Success panel */}
            {aiSuccessMsg && (
              <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl text-xs text-emerald-300 flex items-center gap-2 max-w-lg mx-auto shadow-md">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{aiSuccessMsg}</span>
              </div>
            )}

          </div>
        )}

        {/* ==========================================
            SCREEN 5: DECK DETAIL (CARDS MANAGEMENT)
            ========================================== */}
        {activeScreen === 'deck-detail' && selectedDeckId && (
          <div className="space-y-6 fade-in animate-duration-300">
            {(() => {
              const activeDeck = decks.find(d => d.id === selectedDeckId);
              if (!activeDeck) return <p>دسته بندی یافت نشد</p>;
              
              const activeDeckCards = cards.filter(c => c.deckId === selectedDeckId);
              const filteredCards = activeDeckCards.filter(c => {
                const matchesSearch = c.front.toLowerCase().includes(cardSearchQuery.toLowerCase()) || 
                                     c.back.toLowerCase().includes(cardSearchQuery.toLowerCase());
                const matchesFilter = statusFilter === 'all' || c.status === statusFilter;
                return matchesSearch && matchesFilter;
              });

              return (
                <div className="space-y-6">
                  
                  {/* Deck Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-6 rounded-2xl bg-stone-900/80 border border-stone-800 gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-white font-serif">{activeDeck.name}</h3>
                      <p className="text-xs text-stone-400 mt-1">{activeDeck.description}</p>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => startStudySession(activeDeck.id)}
                        className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs transition-all shadow-md"
                      >
                        شروع مطالعه این دسته
                      </button>
                      <button 
                        onClick={() => handleDeleteDeck(activeDeck.id)}
                        className="px-3 py-2 bg-red-950/40 hover:bg-red-950/80 border border-red-500/30 hover:border-red-500 text-red-400 rounded-xl text-xs transition-all"
                      >
                        حذف دسته‌بندی
                      </button>
                    </div>
                  </div>

                  {/* Search, Filter bar */}
                  <div className="flex flex-col sm:flex-row gap-3 items-center justify-between p-4 rounded-xl bg-stone-900/40 border border-stone-800/80">
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-stone-500 absolute right-3 top-3" />
                      <input 
                        type="text" 
                        placeholder="جستجوی کارت در این جعبه..." 
                        value={cardSearchQuery}
                        onChange={(e) => setCardSearchQuery(e.target.value)}
                        className="w-full bg-stone-950 border border-stone-800 rounded-xl pr-9 pl-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto overflow-x-auto justify-end">
                      <button 
                        onClick={() => setStatusFilter('all')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${statusFilter === 'all' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : 'bg-stone-900 border-stone-800 text-stone-400'}`}
                      >
                        همه کارت‌ها ({activeDeckCards.length})
                      </button>
                      <button 
                        onClick={() => setStatusFilter('new')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${statusFilter === 'new' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' : 'bg-stone-900 border-stone-800 text-stone-400'}`}
                      >
                        جدید ({activeDeckCards.filter(c => c.status === 'new').length})
                      </button>
                      <button 
                        onClick={() => setStatusFilter('learning')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${statusFilter === 'learning' ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' : 'bg-stone-900 border-stone-800 text-stone-400'}`}
                      >
                        در حال یادگیری ({activeDeckCards.filter(c => c.status === 'learning').length})
                      </button>
                      <button 
                        onClick={() => setStatusFilter('graduated')}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${statusFilter === 'graduated' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-stone-900 border-stone-800 text-stone-400'}`}
                      >
                        فارغ‌التحصیل ({activeDeckCards.filter(c => c.status === 'graduated').length})
                      </button>
                    </div>
                  </div>

                  {/* Cards List Table/Grid */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-stone-300">لیست کارت‌های درون جعبه ({filteredCards.length})</h4>
                    
                    {filteredCards.length === 0 ? (
                      <p className="text-xs text-stone-500 text-center py-6">هیچ کارتی با شرایط جستجو/فیلتر فعلی یافت نشد.</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {filteredCards.map(card => (
                          <div key={card.id} className="p-4 rounded-xl bg-stone-900 border border-stone-800 flex justify-between items-start gap-4 hover:border-stone-700 transition-colors">
                            <div className="space-y-2 text-right">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white font-mono break-all">{card.front}</span>
                                {card.status === 'graduated' && <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded-full font-bold">فارغ</span>}
                                {card.status === 'learning' && <span className="text-[9px] bg-orange-500/10 text-orange-400 border border-orange-500/20 px-1.5 py-0.2 rounded-full font-bold">یادگیری</span>}
                                {card.status === 'new' && <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.2 rounded-full font-bold">جدید</span>}
                              </div>
                              <p className="text-xs text-stone-400 leading-relaxed break-all">{card.back}</p>
                              <div className="flex gap-1">
                                {card.tags.map(t => (
                                  <span key={t} className="text-[8px] bg-stone-950 text-stone-500 border border-stone-800 px-1 rounded">{t}</span>
                                ))}
                                <span className="text-[8px] text-stone-500 font-mono">فاصله مرور: {card.interval} روز</span>
                              </div>
                            </div>

                            <div className="flex gap-1.5">
                              <button 
                                onClick={() => speakText(card.front, settings.voiceName)}
                                className="p-1.5 hover:bg-stone-800 rounded-lg text-stone-500 hover:text-white transition-all"
                                title="تلفظ صوتی"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteCard(card.id)}
                                className="p-1.5 hover:bg-red-950/50 rounded-lg text-stone-500 hover:text-red-400 transition-all"
                                title="حذف کارت"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              );
            })()}
          </div>
        )}

        {/* ==========================================
            SCREEN 6: SETTINGS SCREEN
            ========================================== */}
        {activeScreen === 'settings' && (
          <div className="max-w-lg mx-auto space-y-6 fade-in animate-duration-300">
            <div className="flex items-center gap-2 border-b border-stone-800 pb-3">
              <Settings className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-bold text-white font-serif">تنظیمات جعبه لایتنر</h3>
            </div>

            <div className={`p-6 rounded-2xl ${getThemePanel()} border space-y-6 shadow-xl`}>
              
              {/* Daily Goal Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-400 font-bold">هدف روزانه مطالعه فلش کارت</span>
                  <span className="text-xs text-amber-500 font-bold font-mono">{settings.dailyGoal} کارت در روز</span>
                </div>
                <input 
                  type="range" 
                  min="5" 
                  max="50" 
                  value={settings.dailyGoal}
                  onChange={(e) => setSettings(prev => ({ ...prev, dailyGoal: Number(e.target.value) }))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <p className="text-[10px] text-stone-500">مشخص می‌کند چه تعداد تکرار در طول هر روز برای پرشدن نمودار هدف روزانه شما کافی است.</p>
              </div>

              {/* Sound & Speech Effects */}
              <div className="space-y-3.5 border-t border-stone-800 pt-4">
                <h4 className="text-xs font-bold text-stone-300">صدا و تلفظ کلمات</h4>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-400">پخش افکت‌های صوتی کلیک و ورق زدن کاغذ</span>
                  <input 
                    type="checkbox" 
                    checked={settings.soundEnabled}
                    onChange={(e) => setSettings(prev => ({ ...prev, soundEnabled: e.target.checked }))}
                    className="accent-amber-500 w-4 h-4 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-400">تلفظ صوتی خودکار به محض ورق زدن کارت</span>
                  <input 
                    type="checkbox" 
                    checked={settings.autoPronounce}
                    onChange={(e) => setSettings(prev => ({ ...prev, autoPronounce: e.target.checked }))}
                    className="accent-amber-500 w-4 h-4 rounded cursor-pointer"
                  />
                </div>

                {availableVoices.length > 0 && (
                  <div className="space-y-1">
                    <label className="text-xs text-stone-400 block font-bold">انتخاب گوینده صوتی (TTS Voice)</label>
                    <select 
                      value={settings.voiceName}
                      onChange={(e) => setSettings(prev => ({ ...prev, voiceName: e.target.value }))}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                    >
                      <option value="">گوینده پیش‌فرض دستگاه</option>
                      {availableVoices.map(v => (
                        <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Appearance / Themes (Requirement #3) */}
              <div className="space-y-2 border-t border-stone-800 pt-4">
                <h4 className="text-xs font-bold text-stone-300">انتخاب سبک پوسته کلاسیک (طراحی چشم نواز بدون خیرگی)</h4>
                
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <button 
                    onClick={() => setSettings(prev => ({ ...prev, theme: 'slate' }))}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${settings.theme === 'slate' ? 'bg-[#1a1d26] border-amber-500/40 text-amber-400' : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'}`}
                  >
                    <div className="w-5 h-5 rounded-full bg-[#12141c] mx-auto mb-1 border border-stone-700"></div>
                    <span className="text-[10px] font-bold">سنگ لوحی</span>
                  </button>

                  <button 
                    onClick={() => setSettings(prev => ({ ...prev, theme: 'sepia' }))}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${settings.theme === 'sepia' ? 'bg-[#28211b] border-amber-500/40 text-amber-400' : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'}`}
                  >
                    <div className="w-5 h-5 rounded-full bg-[#1b1713] mx-auto mb-1 border border-stone-700"></div>
                    <span className="text-[10px] font-bold">سپیا (قهوه‌ای کتابخانه‌ای)</span>
                  </button>

                  <button 
                    onClick={() => setSettings(prev => ({ ...prev, theme: 'obsidian' }))}
                    className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${settings.theme === 'obsidian' ? 'bg-[#1f2833] border-amber-500/40 text-amber-400' : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'}`}
                  >
                    <div className="w-5 h-5 rounded-full bg-[#0b0c10] mx-auto mb-1 border border-stone-700"></div>
                    <span className="text-[10px] font-bold">ابسیدین (تاریک عمیق)</span>
                  </button>
                </div>
              </div>

              {/* API Security Config for Gemini */}
              <div className="space-y-2 border-t border-stone-800 pt-4">
                <h4 className="text-xs font-bold text-purple-400">🔐 کلید اتصال به هوش مصنوعی دوقلو (Gemini API)</h4>
                <p className="text-[10px] text-stone-400 leading-relaxed">
                  اگر مایل هستید فلش کارت‌های اختصاصی را با سرعت استثنایی با هوش مصنوعی بسازید، کلید خود را وارد کنید. کلید شما در هیچ پایگاه داده جانبی ذخیره نمی‌شود و صرفاً در مرورگر محلی شما جهت ساخت کارت استفاده خواهد شد.
                </p>
                <input 
                  type="password" 
                  value={settings.geminiApiKey}
                  onChange={(e) => setSettings(prev => ({ ...prev, geminiApiKey: e.target.value }))}
                  placeholder="AI_STUDIO_GEMINI_API_KEY..." 
                  className="w-full bg-stone-950 border border-stone-800 focus:border-purple-500 rounded-xl px-4 py-2 text-xs text-white focus:outline-none transition-all font-mono"
                />
              </div>

              {/* Import / Export Backup Data */}
              <div className="space-y-3.5 border-t border-stone-800 pt-4">
                <h4 className="text-xs font-bold text-stone-300">خروجی و ورود داده‌های پشتیبان</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={handleExportBackup}
                    className="p-3 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <Download className="w-4 h-4 text-amber-500" />
                    <span>خروجی گرفتن پشتیبان</span>
                  </button>

                  <label className="p-3 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer text-center">
                    <Upload className="w-4 h-4 text-emerald-500" />
                    <span>بارگذاری فایل پشتیبان</span>
                    <input 
                      type="file" 
                      accept=".json" 
                      onChange={handleImportBackup} 
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

    </div>
  );
}
