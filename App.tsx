/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BookOpen,
  Gamepad2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Volume2,
  HelpCircle,
  ArrowRight,
  Sparkles,
  Info,
  Languages,
  Check,
  ChevronRight,
  MessageCircle,
  Play,
  Flame,
  Search,
  BookOpenCheck,
  Sliders,
  ChevronDown
} from "lucide-react";
import {
  regularConjugations,
  irregularVerbs,
  regularExamples,
  reflexiveConjugation,
  dialogueLessons,
  trainer1Questions,
  trainer2Questions,
  trainer3Questions,
  trainer4Questions,
  trainer5Questions,
  trainer6Questions,
  TrainerQuestion
} from "./data";

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<"theory" | "interactive_conjugator" | "trainers">("theory");
  
  // Trainer selection (1 to 6)
  const [activeTrainer, setActiveTrainer] = useState<number>(1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [wrongAnswersCount, setWrongAnswersCount] = useState<number>(0);
  const [trainerCompleted, setTrainerCompleted] = useState<boolean>(false);
  const [completedTrainers, setCompletedTrainers] = useState<Record<number, boolean>>({});
  const [streak, setStreak] = useState<number>(0);

  // Dialog-specific state (Trainer 6)
  const [dialogueStep, setDialogueStep] = useState<number>(0);
  const [dialogueScore, setDialogueScore] = useState<number>(0);
  const [dialogueOptions, setDialogueOptions] = useState<string[]>([]);
  const [dialogueChecked, setDialogueChecked] = useState<boolean>(false);
  const [dialogueSelected, setDialogueSelected] = useState<string | null>(null);
  const [dialogueSuccess, setDialogueSuccess] = useState<boolean>(false);
  const [dialogueFinished, setDialogueFinished] = useState<boolean>(false);

  // General Interactive Conjugator state
  const [conjVerb, setConjVerb] = useState<string>("hablar");
  const [conjPronoun, setConjPronoun] = useState<string>("tú");

  // Filter/Search for Verbs Quick Search
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showSearchFeedback, setShowSearchFeedback] = useState<string | null>(null);

  // Text to Speech
  const [voiceSupported, setVoiceSupported] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setVoiceSupported(true);
    }
    // Load progress from localStorage
    const savedCompleted = localStorage.getItem("imperativo_completed_trainers");
    if (savedCompleted) {
      try {
        setCompletedTrainers(JSON.parse(savedCompleted));
      } catch (e) {
        console.error("Error reading storage", e);
      }
    }
    const savedStreak = localStorage.getItem("imperativo_streak");
    if (savedStreak) {
      setStreak(parseInt(savedStreak) || 0);
    }
  }, []);

  const speakSpanish = (text: string) => {
    if (!voiceSupported) return;
    try {
      window.speechSynthesis.cancel();
      // Remove punctuation and parenthetical translations for cleaner audio
      const cleanText = text.split("(")[0].replace(/[¡!¿?]/g, "").trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "es-ES";
      // Find a Spanish voice if available
      const voices = window.speechSynthesis.getVoices();
      const esVoice = voices.find(v => v.lang.startsWith("es-") || v.lang.startsWith("ES-"));
      if (esVoice) {
        utterance.voice = esVoice;
      }
      utterance.rate = 0.9; // speak slightly slower for learning clarity
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error", e);
    }
  };

  const getTrainerQuestions = (id: number): TrainerQuestion[] => {
    switch (id) {
      case 1: return trainer1Questions;
      case 2: return trainer2Questions;
      case 3: return trainer3Questions;
      case 4: return trainer4Questions;
      case 5: return trainer5Questions;
      case 6: return trainer6Questions;
      default: return trainer1Questions;
    }
  };

  const startTrainer = (id: number) => {
    setActiveTrainer(id);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswerChecked(false);
    setIsCorrect(false);
    setScore(0);
    setWrongAnswersCount(0);
    setTrainerCompleted(false);

    if (id === 6) {
      // Setup dialogue node
      setDialogueStep(0);
      setDialogueScore(0);
      setDialogueChecked(false);
      setDialogueSelected(null);
      setDialogueSuccess(false);
      setDialogueFinished(false);
    }
  };

  const handleOptionSelect = (option: string) => {
    if (isAnswerChecked) return;
    setSelectedOption(option);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    const questions = getTrainerQuestions(activeTrainer);
    const question = questions[currentQuestionIndex];
    
    // Exact or matched answer
    const exactMatch = question.correctAnswer.trim().toLowerCase() === selectedOption.trim().toLowerCase();
    
    setIsCorrect(exactMatch);
    setIsAnswerChecked(true);

    if (exactMatch) {
      setScore(prev => prev + 1);
      setStreak(prev => {
        const val = prev + 1;
        localStorage.setItem("imperativo_streak", val.toString());
        return val;
      });
      speakSpanish(question.correctAnswer);
    } else {
      setWrongAnswersCount(prev => prev + 1);
      setStreak(0);
      localStorage.setItem("imperativo_streak", "0");
    }
  };

  const handleNextQuestion = () => {
    const questions = getTrainerQuestions(activeTrainer);
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerChecked(false);
      setIsCorrect(false);
    } else {
      // Completed last question
      setTrainerCompleted(true);
      const updated = { ...completedTrainers, [activeTrainer]: true };
      setCompletedTrainers(updated);
      localStorage.setItem("imperativo_completed_trainers", JSON.stringify(updated));
    }
  };

  // Dialogue Step checking (specialized Game 6 layout)
  const handleDialogueOptionSelect = (option: string) => {
    if (dialogueChecked) return;
    setDialogueSelected(option);
  };

  const handleDialogueCheck = () => {
    if (!dialogueSelected) return;
    const currentStepData = dialogueLessons[dialogueStep];
    const isNodeCorrect = dialogueSelected === currentStepData.correctAnswer;

    setDialogueSuccess(isNodeCorrect);
    setDialogueChecked(true);

    if (isNodeCorrect) {
      setDialogueScore(prev => prev + 1);
      speakSpanish(currentStepData.correctAnswer);
    }
  };

  const handleDialogueNext = () => {
    if (dialogueStep + 1 < dialogueLessons.length) {
      setDialogueStep(prev => prev + 1);
      setDialogueSelected(null);
      setDialogueChecked(false);
      setDialogueSuccess(false);
    } else {
      setDialogueFinished(true);
      const updated = { ...completedTrainers, 6: true };
      setCompletedTrainers(updated);
      localStorage.setItem("imperativo_completed_trainers", JSON.stringify(updated));
    }
  };

  const resetAllProgress = () => {
    if (confirm("Ցանկանո՞ւմ եք ջնջել բոլոր խաղերի հաջողությունները և սկսել նորից:")) {
      setCompletedTrainers({});
      setStreak(0);
      localStorage.removeItem("imperativo_completed_trainers");
      localStorage.setItem("imperativo_streak", "0");
      startTrainer(1);
    }
  };

  // Safe conjugator engine to produce dynamic real-time paradigms
  const getConjugationEngine = (verb: string, pronoun: string) => {
    const cleanVerb = verb.toLowerCase().trim();
    const isAR = cleanVerb.endsWith("ar");
    const isER = cleanVerb.endsWith("er");
    const isIR = cleanVerb.endsWith("ir");

    // Check if reflexive
    const isReflexive = cleanVerb.endsWith("se");

    // Irregular lists for tú
    const irregularsList: Record<string, string> = {
      decir: "di",
      hacer: "haz",
      ir: "ve",
      poner: "pon",
      salir: "sal",
      ser: "sé",
      tener: "ten",
      venir: "ven"
    };

    let positive = "";
    let negative = "";
    let translation = "";
    let tip = "";

    if (isReflexive) {
      // handle reflexive verbs like: lavarse, sentarse, levantarse
      if (cleanVerb.includes("lavar")) {
        translation = "լվացվել";
        if (pronoun === "tú") {
          positive = "¡Lávate!";
          negative = "¡No te laves!";
          tip = "lava + te = lávate (արտասանությունը պահպանելու համար դրվում է á շեշտը)։";
        } else if (pronoun === "vosotros") {
          positive = "¡Lavaos!";
          negative = "¡No os lavéis!";
          tip = "lavad - d + os = lavaos (vosotros ձևում d-ն ընկնում է)։";
        } else if (pronoun === "Usted") {
          positive = "¡Lávese!";
          negative = "¡No se lave!";
          tip = "lave + se = lávese (հարգալից մեկ հոգի)։";
        } else {
          positive = "¡Lávense!";
          negative = "¡No se laven!";
          tip = "laven + se = lávense (հարգալից մի քանի հոգի)։";
        }
      } else if (cleanVerb.includes("sentar")) {
        translation = "նստել (e -> ie)";
        if (pronoun === "tú") {
          positive = "¡Siéntate!";
          negative = "¡No te sientes!";
          tip = "sentar ստանում է ie ձայնավորի փոփոխություն (sienta + te = siéntate)։";
        } else if (pronoun === "vosotros") {
          positive = "¡Sentaos!";
          negative = "¡No os sentéis!";
          tip = "vosotros ձևում ձայնավորի փոփոխություն տեղի չի ունենում։";
        } else if (pronoun === "Usted") {
          positive = "¡Siéntese!";
          negative = "¡No se siente!";
          tip = "Usted ձևում նույնպես ie փոփոխությունը պահպանվում է (siente + se = siéntese)։";
        } else {
          positive = "¡Siéntense!";
          negative = "¡No se sienten!";
          tip = "Ustedes ձևում ie փոփոխությունը պահպանվում է (sienten + se = siéntense)։";
        }
      } else if (cleanVerb.includes("levantar")) {
        translation = "վեր կենալ / արթնանալ";
        if (pronoun === "tú") {
          positive = "¡Levántate!";
          negative = "¡No te levantes!";
          tip = "levanta + te = levántate (շեշտը՝ á)։";
        } else if (pronoun === "vosotros") {
          positive = "¡Levantaos!";
          negative = "¡No os levantéis!";
          tip = "levantad - d + os = levantaos։";
        } else if (pronoun === "Usted") {
          positive = "¡Levántese!";
          negative = "¡No se levante!";
          tip = "levante + se = levántese։";
        } else {
          positive = "¡Levántense!";
          negative = "¡No se levanten!";
          tip = "levanten + se = levántense։";
        }
      }
    } else if (irregularsList[cleanVerb]) {
      // Irregular verbs
      const tuForm = irregularsList[cleanVerb];
      if (cleanVerb === "decir") {
        translation = "ասել";
        if (pronoun === "tú") {
          positive = "¡Di!";
          negative = "¡No digas!";
          tip = "tú ձևում անկանոն է՝ di, իսկ ժխտականը՝ no digas (subjunción)։";
        } else if (pronoun === "vosotros") {
          positive = "¡Decid!";
          negative = "¡No digáis!";
          tip = "vosotros ձևը կանոնավոր է (-id)՝ decid:";
        } else if (pronoun === "Usted") {
          positive = "¡Diga!";
          negative = "¡No diga!";
          tip = "Usted հարգալից ձևում դառնում է diga:";
        } else {
          positive = "¡Digan!";
          negative = "¡No digan!";
          tip = "Ustedes ձևում դառնում է digan:";
        }
      } else if (cleanVerb === "hacer") {
        translation = "անել";
        if (pronoun === "tú") {
          positive = "¡Haz!";
          negative = "¡No hagas!";
          tip = "tú-ում անկանոն է՝ haz (no hagas):";
        } else if (pronoun === "vosotros") {
          positive = "¡Haced!";
          negative = "¡No hagáis!";
          tip = "vosotros-ում կանոնավոր haced է:";
        } else if (pronoun === "Usted") {
          positive = "¡Haga!";
          negative = "¡No haga!";
          tip = "Usted ձևում hակառակ վերջավորություն՝ haga:";
        } else {
          positive = "¡Hagan!";
          negative = "¡No hagan!";
          tip = "Ustedes ձևում՝ hagan:";
        }
      } else if (cleanVerb === "ir") {
        translation = "գնալ";
        if (pronoun === "tú") {
          positive = "¡Ve!";
          negative = "¡No vayas!";
          tip = "Ամենահայտնի անկանոն ձևերից մեկն է: վե (ve / no vayas):";
        } else if (pronoun === "vosotros") {
          positive = "¡Id!";
          negative = "¡No vayáis!";
          tip = "vosotros-ում id է:";
        } else if (pronoun === "Usted") {
          positive = "¡Vaya!";
          negative = "¡No vaya!";
          tip = "Usted ձևում հարգալից՝ vaya:";
        } else {
          positive = "¡Vayan!";
          negative = "¡No vayan!";
          tip = "Ustedes ձևում հոգնակի՝ vayan:";
        }
      } else if (cleanVerb === "ser") {
        translation = "լինել";
        if (pronoun === "tú") {
          positive = "¡Sé!";
          negative = "¡No seas!";
          tip = "tú ձևում sé է (գրավոր շեշտով, որ տարբերվի se դերանունից)։";
        } else if (pronoun === "vosotros") {
          positive = "¡Sed!";
          negative = "¡No seáis!";
          tip = "vosotros-ում sed:";
        } else if (pronoun === "Usted") {
          positive = "¡Sea!";
          negative = "¡No sea!";
          tip = "Usted հարգալից sea:";
        } else {
          positive = "¡Sean!";
          negative = "¡No sean!";
          tip = "Ustedes ձևում sean:";
        }
      } else if (cleanVerb === "venir") {
        translation = "գալ";
        if (pronoun === "tú") {
          positive = "¡Ven!";
          negative = "¡No vengas!";
          tip = "tú ձևում անկանոն է՝ ven:";
        } else if (pronoun === "vosotros") {
          positive = "¡Venid!";
          negative = "¡No vengáis!";
          tip = "vosotros ձևում կանոնավոր venid է:";
        } else if (pronoun === "Usted") {
          positive = "¡Venga!";
          negative = "¡No venga!";
          tip = "Usted հարգալից venga:";
        } else {
          positive = "¡Vengan!";
          negative = "¡No vengan!";
          tip = "Ustedes հարգալից vengan:";
        }
      } else {
        // Fallback generic dynamic irregular positive
        translation = "անկանոն բայ";
        positive = `¡${tuForm}!`;
        negative = `¡No ...!`;
        tip = "Այս բայը ունի անկանոն հիմք tú դրական ձևում:";
      }
    } else {
      // Regular Verbs logic (AR, ER, IR)
      if (isAR) {
        translation = "կանոնավոր բայ (-AR)";
        const root = cleanVerb.substring(0, cleanVerb.length - 2);
        if (pronoun === "tú") {
          positive = `¡${root}a!`;
          negative = `¡No ${root}es!`;
          tip = "-AR բայերի tú ձևը դրականում վերջանում է -a, ժխտականում՝ -es։";
        } else if (pronoun === "vosotros") {
          positive = `¡${root}ad!`;
          negative = `¡No ${root}éis!`;
          tip = "-AR բայերի vosotros ձևը դրականում վերջանում է -ad, ժխտականում՝ -éis։";
        } else if (pronoun === "Usted") {
          positive = `¡${root}e!`;
          negative = `¡No ${root}e!`;
          tip = "-AR բայերի Usted ձևն ունի հակառակ վերջավորություն՝ -e։";
        } else {
          positive = `¡${root}en!`;
          negative = `¡No ${root}en!`;
          tip = "-AR բայերի Ustedes ձևն ունի հակառակ վերջավորություն՝ -en։";
        }
      } else if (isER) {
        translation = "կանոնավոր բայ (-ER)";
        const root = cleanVerb.substring(0, cleanVerb.length - 2);
        if (pronoun === "tú") {
          positive = `¡${root}e!`;
          negative = `¡No ${root}as!`;
          tip = "-ER բայերի tú ձևը դրականում վերջանում է -e, ժխտականում՝ -as։";
        } else if (pronoun === "vosotros") {
          positive = `¡${root}ed!`;
          negative = `¡No ${root}áis!`;
          tip = "-ER բայերի vosotros ձևը դրականում վերջանում է -ed, ժխտականում՝ -áis։";
        } else if (pronoun === "Usted") {
          positive = `¡${root}a!`;
          negative = `¡No ${root}a!`;
          tip = "-ER բայերի Usted ձևն ունի հակառակ վերջավորություն՝ -a։";
        } else {
          positive = `¡${root}an!`;
          negative = `¡No ${root}an!`;
          tip = "-ER բայերի Ustedes ձևն ունի հակառակ վերջավորություն՝ -an։";
        }
      } else if (isIR) {
        translation = "կանոնավոր բայ (-IR)";
        const root = cleanVerb.substring(0, cleanVerb.length - 2);
        if (pronoun === "tú") {
          positive = `¡${root}e!`;
          negative = `¡No ${root}as!`;
          tip = "-IR բայերի tú ձևը դրականում վերջանում է -e, ժխտականում՝ -as։";
        } else if (pronoun === "vosotros") {
          positive = `¡${root}id!`;
          negative = `¡No ${root}áis!`;
          tip = "-IR բայերի vosotros ձևը դրականում վերջանում է -id, ժխտականում՝ -áis։";
        } else if (pronoun === "Usted") {
          positive = `¡${root}a!`;
          negative = `¡No ${root}a!`;
          tip = "-IR բայերի Usted ձևն ունի հակառակ վերջավորություն՝ -a։";
        } else {
          positive = `¡${root}an!`;
          negative = `¡No ${root}an!`;
          tip = "-IR բայերի Ustedes ձևն ունի հակառակ վերջավորություն՝ -an։";
        }
      }
    }

    return { positive, negative, translation, tip };
  };

  const currentConjInfo = getConjugationEngine(conjVerb, conjPronoun);

  // Quick verb lookup input logic
  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const query = searchQuery.toLowerCase().trim();
    
    // Check if matches known ones
    const matchesReflexive = ["lavarse", "sentarse", "levantarse"].includes(query);
    const matchesIrregular = ["decir", "hacer", "ir", "poner", "salir", "ser", "tener", "venir"].includes(query);
    const matchesRegular = ["hablar", "comer", "vivir"].includes(query);

    if (matchesReflexive || matchesIrregular || matchesRegular) {
      setConjVerb(query);
      setShowSearchFeedback(`Հաջողությամբ գտնվեց «${query}» բայը։ Տես ստորև։`);
    } else {
      // Fallback guessing
      if (query.endsWith("se")) {
        setConjVerb("lavarse");
        setShowSearchFeedback(`«${query}»-ի փոխարեն ցուցադրվում է վերադարձական «lavarse» բայի օրինակը:`);
      } else if (query.endsWith("ar")) {
        setConjVerb("hablar");
        setShowSearchFeedback(`«${query}»-ի փոխարեն ցուցադրվում է կանոնավոր -AR «hablar» բայի օրինակը:`);
      } else if (query.endsWith("er")) {
        setConjVerb("comer");
        setShowSearchFeedback(`«${query}»-ի փոխարեն ցուցադրվում է կանոնավոր -ER «comer» բայի օրինակը:`);
      } else if (query.endsWith("ir")) {
        setConjVerb("vivir");
        setShowSearchFeedback(`«${query}»-ի փոխարեն ցուցադրվում է կանոնավոր -IR «vivir» բայի օրինակը:`);
      } else {
        setShowSearchFeedback(`Բայը չգտնվեց, բայց կարող եք ընտրել ցանկից:`);
      }
    }

    setTimeout(() => setShowSearchFeedback(null), 5000);
  };

  const currentTrainerQuestions = getTrainerQuestions(activeTrainer);
  const percentComplete = Math.round((Object.keys(completedTrainers).length / 6) * 100);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-400 selection:text-black antialiased pb-20">
      {/* Dynamic Header Badge for visual polish */}
      <div className="bg-amber-500 text-black font-mono text-center text-xs font-bold py-2.5 px-4 tracking-[0.25em] flex items-center justify-center gap-2 uppercase border-b-2 border-black">
        <span className="animate-pulse">🇪🇸</span>
        <span>Իսպաներենի Ինտերակտիվ Ուսուցիչ (Imperativo) հայերեն բացատրություններով</span>
        <span className="animate-pulse">🇦🇲</span>
      </div>

      {/* Main Container Hero */}
      <header className="max-w-5xl mx-auto px-4 pt-12 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 bg-zinc-900/40 p-6 md:p-10 border-2 border-zinc-800">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4">
              <div className="bg-amber-500 text-black p-3.5 border-2 border-black">
                <Sliders className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-amber-400 font-black tracking-[0.3em] uppercase">Ինտերակտիվ Դասագիրք</span>
                <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase italic leading-none">Imperativo իսպաներենում</h1>
              </div>
            </div>
            <p className="mt-6 text-zinc-400 text-sm md:text-base leading-relaxed font-sans font-medium">
              Հուսալի ու պարզ ուղեցույց՝ հասկանալու, թե երբ և ինչպես օգտագործել իսպաներենի հրամայական եղանակը, ինչպես կառուցել ժխտական ձևերը և ճիշտ տեղադրել դերանունները:
            </p>
          </div>

          {/* Progress Indicators Cluster */}
          <div className="flex flex-row flex-wrap items-center gap-6 bg-zinc-900 border-2 border-zinc-800 p-5 shrink-0 self-stretch justify-between md:justify-start">
            <div className="text-left px-2">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.2em] font-bold">Դասընթաց</div>
              <div className="text-3xl font-black text-white font-mono mt-1">{percentComplete}%</div>
              <div className="w-24 bg-zinc-850 h-2 overflow-hidden mt-2 border border-zinc-700">
                <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: `${percentComplete}%` }} />
              </div>
            </div>

            <div className="h-10 w-[1px] bg-zinc-800 hidden sm:block" />

            <div className="text-left px-2 flex items-center gap-3">
              <div className="bg-amber-500/10 text-amber-400 p-2.5 border border-amber-500/30">
                <Flame className="w-5 h-5 fill-amber-400 text-amber-400" />
              </div>
              <div className="text-left">
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.2em] font-bold font-mono">Օրական սլոտ</div>
                <div className="text-xl font-black text-white font-mono mt-0.5">{streak} 🔥</div>
              </div>
            </div>

            <div className="h-10 w-[1px] bg-zinc-800 hidden sm:block" />

            <button
              onClick={resetAllProgress}
              className="text-zinc-500 hover:text-red-500 hover:bg-zinc-850 transition-all p-3 border border-zinc-800 flex items-center justify-center self-center"
              title="Մաքրել բոլոր արդյունքները"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Tabs navigation */}
      <div className="max-w-5xl mx-auto px-4 mt-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 border-2 border-zinc-850 bg-zinc-900/20 p-2">
          <button
            onClick={() => setActiveTab("theory")}
            className={`py-4 px-4 text-xs font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2.5 border ${
              activeTab === "theory"
                ? "bg-white text-black border-white"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900 border-transparent"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>1. Տեսություն & Օրինակներ</span>
          </button>
          <button
            onClick={() => setActiveTab("interactive_conjugator")}
            className={`py-4 px-4 text-xs font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2.5 border ${
              activeTab === "interactive_conjugator"
                ? "bg-white text-black border-white"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900 border-transparent"
            }`}
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span>2. Ինտերակտիվ Խոնարհիչ</span>
          </button>
          <button
            onClick={() => setActiveTab("trainers")}
            className={`py-4 px-4 text-xs font-black tracking-widest uppercase transition-all flex items-center justify-center gap-2.5 border ${
              activeTab === "trainers"
                ? "bg-white text-black border-white"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900 border-transparent"
            }`}
          >
            <Gamepad2 className="w-4 h-4 shrink-0" />
            <span>3. 6 Խաղ-Մարմարզիչ</span>
          </button>
        </div>
      </div>

      {/* Primary Panels area */}
      <main className="max-w-5xl mx-auto px-4 mt-6">
        
        {/* TAB 1: THEORY */}
        {activeTab === "theory" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Quick Banner Alert */}
            <div className="bg-amber-500 text-black border-4 border-black p-6 flex items-start gap-4 rounded-none">
              <Info className="w-5 h-5 text-black mt-0.5 shrink-0" />
              <div className="text-sm font-semibold leading-relaxed">
                <strong>💡 Ինչ է Imperativo-ն:</strong> Իսպաներենում այն օգտագործում ենք, երբ ուզում ենք մեկին ասել՝ ինչ անի կամ ինչ չանի:
                Հայերենում սա համապատասխանում է <strong>հրամայական եղանակին</strong> (օրինակ՝ <em>Արի՛, Լսի՛ր, Մի՛ խոսիր</em>):
              </div>
            </div>

            {/* Grid layout of key usage categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Card 1: Usage contexts */}
              <div className="bg-zinc-900 border-2 border-zinc-800 p-6 md:p-8 rounded-none">
                <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2.5 uppercase tracking-wider">
                  <span className="w-3 h-3 bg-amber-500 border border-black" />
                  1. Երբ ենք օգտագործում Imperativo
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-none">
                    <span className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest">Հրաման</span>
                    <p className="font-mono text-sm font-bold text-white mt-1.5">Ven aquí. <span className="font-sans font-medium text-zinc-400"> — Արի՛ այստեղ։</span></p>
                    <p className="font-mono text-sm font-bold text-white">Cierra la puerta. <span className="font-sans font-medium text-zinc-400"> — Փակի՛ր դուռը։</span></p>
                    <p className="font-mono text-sm font-bold text-white">Haz la tarea. <span className="font-sans font-medium text-zinc-400"> — Արա՛ առաջադրանքը։</span></p>
                  </div>
                  
                  <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-none">
                    <span className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest">Խնդրանք (por favor-ով)</span>
                    <p className="font-mono text-sm font-bold text-white mt-1.5">Ayúdame, por favor. <span className="font-sans font-medium text-zinc-400"> — Օգնի՛ր ինձ, խնդրում եմ։</span></p>
                    <p className="font-mono text-sm font-bold text-white">Espera un momento, por favor. <span className="font-sans font-medium text-zinc-400"> — Սպասի՛ր մի պահ, խնդրում եմ։</span></p>
                    <p className="font-mono text-sm font-bold text-white">Háblame despacio, por favor. <span className="font-sans font-medium text-zinc-400"> — Խոսի՛ր ինձ հետ դանդաղ, խնդրում եմ։</span></p>
                  </div>

                  <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-none">
                    <span className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest">Խորհուրդ</span>
                    <p className="font-mono text-sm font-bold text-white mt-1.5">Descansa un poco. <span className="font-sans font-medium text-zinc-400"> — Մի քիչ հանգստացի՛ր։</span></p>
                    <p className="font-mono text-sm font-bold text-white">Bebe más agua. <span className="font-sans font-medium text-zinc-400"> — Ավելի շատ ջուր խմի՛ր։</span></p>
                    <p className="font-mono text-sm font-bold text-white">Estudia todos los días. <span className="font-sans font-medium text-zinc-400"> — Սովորի՛ր ամեն օր։</span></p>
                  </div>

                  <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-none">
                    <span className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest">Հրահանգ</span>
                    <p className="font-mono text-sm font-bold text-white mt-1.5">Lee el texto. <span className="font-sans font-medium text-zinc-400"> — Կարդա՛ տեքստը։</span></p>
                    <p className="font-mono text-sm font-bold text-white">Escribe las respuestas. <span className="font-sans font-medium text-zinc-400"> — Գրի՛ր պատասխանները։</span></p>
                  </div>
                </div>
              </div>

              {/* Card 2: Pronoun Matrix */}
              <div className="bg-zinc-900 border-2 border-zinc-800 p-6 md:p-8 rounded-none flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2.5 uppercase tracking-wider">
                    <span className="w-3 h-3 bg-amber-500 border border-black" />
                    2. Դիմելաձևերի աղյուսակ
                  </h3>
                  <p className="text-xs text-zinc-400 mb-4 leading-relaxed font-medium">
                    Իսպաներենում հրամայականը փոփոխվում է՝ կախված նրանից, թե ում ենք դիմում։
                  </p>
                  <div className="overflow-x-auto border border-zinc-800 rounded-none">
                    <table className="w-full text-left text-sm border-collapse">
                      <thead className="bg-[#121214] text-zinc-300 font-mono text-xs uppercase border-b border-zinc-850">
                        <tr>
                          <th className="p-3">Դիմելաձև</th>
                          <th className="p-3">Երբ ենք օգտագործում</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-850 text-zinc-300 bg-zinc-950/20">
                        <tr className="hover:bg-zinc-900/50">
                          <td className="p-3 font-black text-amber-400 font-mono">tú</td>
                          <td className="p-3">դու՝ ոչ պաշտոնական (ընկերներ, ընտանիք)</td>
                        </tr>
                        <tr className="hover:bg-zinc-900/50">
                          <td className="p-3 font-black text-amber-400 font-mono">vosotros/as</td>
                          <td className="p-3">դուք՝ ոչ պաշտոնական (Իսպանիայում)</td>
                        </tr>
                        <tr className="hover:bg-zinc-900/50">
                          <td className="p-3 font-black text-amber-400 font-mono">Usted</td>
                          <td className="p-3">Դուք՝ հարգալից, 1 մարդու</td>
                        </tr>
                        <tr className="hover:bg-zinc-900/50">
                          <td className="p-3 font-black text-amber-400 font-mono">Ustedes</td>
                          <td className="p-3">Դուք / դուք՝ մի քանի մարդու</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-8 bg-zinc-950 p-5 border border-zinc-850 rounded-none">
                  <h4 className="text-[10px] font-mono font-black text-zinc-400 uppercase tracking-[0.2em] mb-3">Օրինակ՝ hablar (խոսել) բայով</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="bg-zinc-900 p-3 border border-zinc-800"><strong className="text-amber-400">tú:</strong> habla (խոսի՛ր)</div>
                    <div className="bg-zinc-900 p-3 border border-zinc-800"><strong className="text-amber-400">vosotros:</strong> hablad (խոսե՛ք)</div>
                    <div className="bg-zinc-900 p-3 border border-zinc-800"><strong className="text-amber-400">Usted:</strong> hable (խոսե՛ք)</div>
                    <div className="bg-zinc-900 p-3 border border-zinc-800"><strong className="text-amber-400">Ustedes:</strong> hablen (խոսե՛ք)</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Regular Imperative Rules and Table */}
            <div className="bg-zinc-900 border-2 border-zinc-800 p-6 md:p-8 rounded-none">
              <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2.5 uppercase tracking-wider">
                <span className="w-3 h-3 bg-amber-500 border border-black" />
                3. Կանոնավոր բայերի խոնարհումը (Դրական)
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                Կանոնավոր բայերի համար ունենք երեք հիմնական դասեր՝ <strong>-AR</strong>, <strong>-ER</strong> և <strong>-IR</strong>: Խոնարհման վերջավորությունները հետևյալն են.
              </p>
              
              <div className="overflow-x-auto border border-zinc-800 rounded-none">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-[#121214] text-zinc-300 font-mono text-xs uppercase border-b border-zinc-850">
                    <tr>
                      <th className="p-3 text-left">Դիմելաձև</th>
                      <th className="p-3 text-left">Hablar (-AR)</th>
                      <th className="p-3 text-left">Comer (-ER)</th>
                      <th className="p-3 text-left">Vivir (-IR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-850 text-zinc-200 bg-zinc-950/10">
                    {regularConjugations.map((row) => (
                      <tr key={row.pronoun} className="hover:bg-zinc-900/50 transition-colors">
                        <td className="p-3 font-semibold text-white">
                          {row.pronoun} <span className="text-xs font-normal text-zinc-500 block">{row.armenianDesc}</span>
                        </td>
                        <td className="p-3">
                          <span className="font-mono text-amber-400 font-bold block">{row.arExample.split(" ")[0]}</span>
                          <span className="text-xs text-zinc-500">{row.arExample.split("(")[1]?.replace(")", "") || ""}</span>
                        </td>
                        <td className="p-3">
                          <span className="font-mono text-amber-400 font-bold block">{row.erExample.split(" ")[0]}</span>
                          <span className="text-xs text-zinc-500">{row.erExample.split("(")[1]?.replace(")", "") || ""}</span>
                        </td>
                        <td className="p-3">
                          <span className="font-mono text-amber-400 font-bold block">{row.irExample.split(" ")[0]}</span>
                          <span className="text-xs text-zinc-500">{row.irExample.split("(")[1]?.replace(")", "") || ""}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Accent & Stem vowel mutation tips */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="p-5 bg-zinc-950 border border-emerald-950 rounded-none">
                  <h4 className="font-bold text-white text-sm flex items-center gap-2 mb-2 uppercase tracking-wide">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Tú ձևի պարզ կանոնը
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Ամենահեշտ հիշվող ձևն է: Կանոնավոր բայերի դրական <strong>tú</strong> ձևը լիովին համընկնում է սովորական Ներկա ժամանակի (Presente) 3-րդ դեմքի (él/ella/Usted) հետ:
                    <br /><span className="text-amber-400 font-mono mt-1 inline-block">hablar &rarr; habla, comer &rarr; come, vivir &rarr; vive</span>
                  </p>
                </div>
                <div className="p-5 bg-zinc-950 border border-amber-500/10 rounded-none">
                  <h4 className="font-bold text-white text-sm flex items-center gap-2 mb-2 uppercase tracking-wide">
                    <Info className="w-4 h-4 text-amber-500" />
                    Ձայնավորի փոփոխություն ունեցող բայեր
                  </h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Եթե բայը ներկա ժամանակում ունի արմատական ձայնավորի փոփոխություն (<em>E &rarr; IE, E &rarr; I, O &rarr; UE, U &rarr; UE</em>), ապա այն պահպանվում է նաև Imperativo-ում՝
                    <br />• <strong className="text-amber-400 font-mono text-[11px]">pensar:</strong> <span className="font-mono">piensa</span>, <strong className="text-amber-400 font-mono text-[11px]">cerrar:</strong> <span className="font-mono">cierra</span>
                    <br />• <strong className="text-amber-400 font-mono text-[11px]">pedir:</strong> <span className="font-mono">pide</span>, <strong className="text-amber-400 font-mono text-[11px]">repetir:</strong> <span className="font-mono">repite</span>
                    <br />• <strong className="text-amber-400 font-mono text-[11px]">dormir:</strong> <span className="font-mono">duerme</span>, <strong className="text-amber-400 font-mono text-[11px]">jugar:</strong> <span className="font-mono">juega</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Card 4: Irregulars and Flashcards */}
            <div className="bg-zinc-900 border-2 border-zinc-800 p-6 md:p-8 rounded-none">
              <h3 className="text-xl font-black text-white mb-2 flex items-center gap-2.5 uppercase tracking-wider">
                <span className="w-3 h-3 bg-amber-500 border border-black" />
                4. Շատ կարևոր անկանոն ձևեր (tú ձևում)
              </h3>
              <p className="text-sm text-zinc-400 mb-6 leading-relaxed font-semibold">
                Այս 8 բայերը չեն ենթարկվում կանոններին և tú ձևում ունեն կարճ, անկանոն հիմքեր: Դրանք պետք է սովորել անգիր։
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {irregularVerbs.map((verb) => (
                  <div key={verb.infinitive} className="bg-zinc-950 p-4 border border-zinc-850 rounded-none relative overflow-hidden group hover:border-amber-500 hover:bg-zinc-900 transition-all">
                    <div className="text-[10px] uppercase font-mono text-zinc-500">{verb.infinitive} ({verb.translation})</div>
                    <div className="text-2xl font-black text-amber-400 mt-1.5 font-mono tracking-tight">{verb.imperativeTu}!</div>
                    <div className="text-xs text-zinc-300 mt-2 italic font-sans leading-tight">
                      {verb.exampleSp} 
                      <span className="text-zinc-500 block font-normal not-italic mt-1 text-[11px] font-sans">{verb.exampleArm}</span>
                    </div>
                    <button
                      onClick={() => speakSpanish(verb.imperativeTu)}
                      className="absolute top-2.5 right-2.5 p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-805 transition-all bg-zinc-900 border border-zinc-805 opacity-0 group-hover:opacity-100"
                      title="Արտասանել"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 5: Reflexive and Pronoun rule details */}
            <div className="bg-zinc-900 border-2 border-zinc-800 p-6 md:p-8 rounded-none space-y-8">
              
              <div>
                <h3 className="text-xl font-black text-white mb-2 flex items-center gap-2.5 uppercase tracking-wider">
                  <span className="w-3 h-3 bg-amber-500 border border-black" />
                  5. Վերադարձական բայեր և դերանունների կցումը
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed mb-4 font-medium">
                  <strong>Դրական Imperativo-ում</strong> վերադարձական դերանունը (<em>me, te, se, nos, os, se</em>) և ուղիղ/անուղղակի դերանունները <strong>կպնում են բայի վերջում</strong> և գրվում միասին:
                </p>

                <div className="p-5 bg-zinc-950 border border-amber-500/10 rounded-none flex items-start gap-4">
                  <Info className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-sm uppercase tracking-wide">⚠️ Ինչու է շեշտ դրվում.</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed mt-1.5">
                      Երբ դերանունը միանում է բայի վերջին, բառի վանկերի քանակը մեծանում է: Որպեսզի արտասանական շեշտը մնա նույն տեղում (կանոնավոր վայրում), մենք ստիպված ենք գրել <strong>գրավոր շեշտ (՛)</strong> համապատասխան ձայնավորին:
                      <br /><span className="font-mono bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-amber-400 font-bold mt-2 inline-block">lava + te = lávate</span> (լվացվի՛ր)
                      <br /><span className="font-mono bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-amber-400 font-bold mt-1 inline-block">levanta + te = levántate</span> (շուտ արթնացի՛ր)
                    </p>
                  </div>
                </div>

                <div className="mt-6 overflow-x-auto border border-zinc-800 rounded-none">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-[#121214] text-zinc-300 font-mono text-xs uppercase border-b border-zinc-850">
                      <tr>
                        <th className="p-3">Դիմելաձև</th>
                        <th className="p-3">Լվացվել (lavarse)</th>
                        <th className="p-3">Հայերեն թարգմանություն</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-850 text-zinc-300 bg-zinc-950/20">
                      {reflexiveConjugation.map((row) => (
                        <tr key={row.pronoun} className="hover:bg-zinc-900/40">
                          <td className="p-3 font-semibold text-white">{row.pronoun}</td>
                          <td className="p-3 font-mono text-amber-400 font-bold">{row.form}</td>
                          <td className="p-3">{row.translation} <span className="text-xs text-zinc-500 block italic mt-0.5">{row.details}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Accent and Double pronoun logic block */}
              <div className="border-t-2 border-zinc-800 pt-8">
                <h4 className="text-lg font-black text-white uppercase tracking-wider mb-3">6. Երկու դերանուն միասին և «se lo» կանոնը</h4>
                <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                  Երբ ունենք և՛ ում (անուղղակի), և՛ ինչ (ուղիղ) դերանուններ, հերթականությունը խստորեն հետևյալն է՝ <strong>ում + ինչ</strong> (Indirect + Direct)։
                  <br />Օրինակ՝ <span className="font-mono font-bold text-white bg-zinc-950 border border-zinc-850 px-2 py-0.5 rounded-none">Dámelo</span> (Տո՛ւր ինձ այն): <em>da</em> (տուր) + <em>me</em> (ինձ) + <em>lo</em> (այն):
                </p>

                <div className="p-5 bg-red-950/20 text-zinc-300 border border-red-950/70 rounded-none">
                  <span className="text-[10px] font-mono font-black text-red-400 bg-red-950 border border-red-900/60 px-2.5 py-1 uppercase tracking-widest">Կարևոր Բացառություն</span>
                  <h5 className="font-bold text-white text-sm mt-3 uppercase tracking-wide">Երբ le / les դառնում են se</h5>
                  <p className="text-xs text-zinc-400 leading-relaxed mt-1.5">
                    Իսպաներենում սխալ է կողք կողքի օգտագործել երկու «L»-ով սկսվող դերանունները (օրինակ՝ <em>le lo, les la</em>): Այդ պատճառով le/les դերանունը փոխվում է <strong>se</strong>-ի։
                    <br />• <em className="text-zinc-500 block mt-1">Սխալ է՝ Dálelo</em>
                    <br />• <strong>Ճիշտ է՝ <span className="font-mono text-amber-400">Dáselo.</span></strong> (Տո՛ւր այն նրան) | <em>se</em> (նրան - le-ի փոխարեն) + <em>lo</em> (այն):
                  </p>
                </div>
              </div>

              {/* Positive vs Negative rules */}
              <div className="border-t-2 border-zinc-800 pt-8">
                <h4 className="text-lg font-black text-white uppercase tracking-wider mb-3">7. Ժխտական Imperativo և Դերանունների Դիրքը</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Ժխտական հրամայականում (<em>Մի՛ արա</em>) tú ձևում խոնարհումը փոխվում է (այն օգտագործում է Subjuntivo-ի ձևերը)։ 
                  Բացի այդ, <strong>դերանուններն անջատվում են և դրվում բայից առաջ</strong>.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                  <div className="p-5 bg-zinc-950 border border-zinc-850 rounded-none">
                    <span className="text-[10px] font-mono tracking-widest font-black text-emerald-400 block mb-2 uppercase">ԴՐԱԿԱՆ (Դերանունը վերջում)</span>
                    <div className="font-mono font-bold text-white">• Cómpralo. <span className="font-sans font-normal text-zinc-500">(Գնի՛ր այն)</span></div>
                    <div className="font-mono font-bold text-white">• Lávate. <span className="font-sans font-normal text-zinc-500">(Լվացվի՛ր)</span></div>
                    <div className="font-mono font-bold text-white">• Dámelo. <span className="font-sans font-normal text-zinc-500">(Տո՛ւր ինձ այն)</span></div>
                  </div>
                  <div className="p-5 bg-zinc-950 border border-red-950/65 rounded-none">
                    <span className="text-[10px] font-mono tracking-widest font-black text-red-400 block mb-2 uppercase">ԺԽՏԱԿԱՆ (Դերանունը սկզբում)</span>
                    <div className="font-mono font-bold text-white">• No lo compres. <span className="font-sans font-normal text-zinc-500">(Մի՛ գնիր այն)</span></div>
                    <div className="font-mono font-bold text-white">• No te laves now. <span className="font-sans font-normal text-zinc-500">(Հիմա մի՛ լվացվիր)</span></div>
                    <div className="font-mono font-bold text-white">• No me lo des. <span className="font-sans font-normal text-zinc-500">(Մի՛ տուր ինձ այն)</span></div>
                  </div>
                </div>
              </div>

            </div>

            {/* Quick Dialogue Example preview */}
            <div className="bg-zinc-900 border-2 border-zinc-800 p-6 md:p-8 rounded-none">
              <h3 className="text-xl font-black text-white mb-2 flex items-center justify-between uppercase tracking-wide">
                <span>💬 Փոքր երկխոսություն Imperativo-ով</span>
                <span className="text-[11px] font-mono font-black bg-emerald-950 text-emerald-400 px-3 py-1 border border-emerald-900/45 rounded-none">Գործնական Օրինակ</span>
              </h3>
              <div className="space-y-3 mt-6 text-sm leading-relaxed">
                <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-none">
                  <p className="font-semibold text-amber-400">Lucía: Carlos, ven aquí, por favor.</p>
                  <p className="text-zinc-400 text-xs mt-1"> — Կառլոս, արի այստեղ, խնդրում եմ։</p>
                </div>
                <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-none">
                  <p className="font-semibold text-zinc-300">Carlos: Sí, dime.</p>
                  <p className="text-zinc-400 text-xs mt-1"> — Այո, ասա՛։</p>
                </div>
                <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-none">
                  <p className="font-semibold text-amber-400">Lucía: Lee este texto y repite las frases.</p>
                  <p className="text-zinc-400 text-xs mt-1"> — Կարդա՛ այս տեքստը և կրկնի՛ր նախադասությունները։</p>
                </div>
                <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-none">
                  <p className="font-semibold text-zinc-300">Carlos: Vale. ¿Después escribo las respuestas?</p>
                  <p className="text-zinc-400 text-xs mt-1"> — Լավ։ Հետո գրո՞ւմ եմ պատասխանները։</p>
                </div>
                <div className="bg-zinc-950 p-4 border border-zinc-850 rounded-none">
                  <p className="font-semibold text-amber-400">Lucía: Sí, escríbelas en tu cuaderno.</p>
                  <p className="text-zinc-400 text-xs mt-1"> — Այո, գրի՛ր դրանք քո տետրում։</p>
                </div>
              </div>
            </div>

            {/* Quick Practice test teaser */}
            <div className="bg-amber-500 text-black border-4 border-black p-6 md:p-8 rounded-none flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h4 className="text-xl font-black uppercase tracking-wide flex items-center gap-2">
                  <Sparkles className="w-5 h-5 fill-black text-black" />
                  Պատրա՞ստ եք ստուգել գիտելիքները:
                </h4>
                <p className="text-sm text-black font-semibold mt-1.5 leading-relaxed">
                  Մենք պատրաստել ենք 6 մասնագիտացված խաղ-մարզիչներ՝ կանոնավոր ձևերից մինչև բարդ դերանուններ:
                </p>
              </div>
              <button
                onClick={() => setActiveTab("trainers")}
                className="bg-black text-white hover:bg-zinc-900 border border-black font-bold text-xs uppercase tracking-wider px-6 py-4 rounded-none active:scale-95 transition-all shrink-0 flex items-center gap-2"
              >
                Սկսել Մարզումը
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </motion.div>
        )}

        {/* TAB 2: INTERACTIVE CONJUGATOR ENGINE */}
        {activeTab === "interactive_conjugator" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Realtime Conjugator sandbox card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-slate-100 pb-5">
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-amber-600" />
                    Ինտերակտիվ Խոնարհման Լաբորատորիա
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Ընտրեք ցանկացած բայ կամ դիմելաձև և տեսեք, թե ինչպես են փոխվում դրական և ժխտական հրամայականները:
                  </p>
                </div>

                {/* Quick query search box */}
                <form onSubmit={handleQuickSearch} className="flex items-center gap-2 max-w-sm w-full">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Գրեք բայ (օր.՝ cantar, irse)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-50 pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-slate-800"
                    />
                  </div>
                  <button type="submit" className="bg-slate-800 text-white px-3 py-2 rounded-xl text-xs font-bold hover:bg-slate-700 active:scale-95 transition-all">
                    Փնտրել
                  </button>
                </form>
              </div>

              {showSearchFeedback && (
                <div className="bg-slate-100 text-slate-800 text-xs py-2 px-4 rounded-xl border border-slate-200 mb-4 animate-fade-in">
                  📢 {showSearchFeedback}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Left controls: Select verb */}
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">1. Ընտրեք Բայը</label>
                    <div className="grid grid-cols-1 gap-2">
                      <div className="font-semibold text-[11px] text-slate-400 mt-2">Կանոնավորներ</div>
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          onClick={() => setConjVerb("hablar")}
                          className={`py-2 px-1 text-xs rounded-lg font-mono font-bold border transition-all ${conjVerb === "hablar" ? "bg-amber-600 text-white border-amber-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
                        >
                          hablar
                        </button>
                        <button
                          onClick={() => setConjVerb("comer")}
                          className={`py-2 px-1 text-xs rounded-lg font-mono font-bold border transition-all ${conjVerb === "comer" ? "bg-amber-600 text-white border-amber-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
                        >
                          comer
                        </button>
                        <button
                          onClick={() => setConjVerb("vivir")}
                          className={`py-2 px-1 text-xs rounded-lg font-mono font-bold border transition-all ${conjVerb === "vivir" ? "bg-amber-600 text-white border-amber-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
                        >
                          vivir
                        </button>
                      </div>

                      <div className="font-semibold text-[11px] text-slate-400 mt-2">Անկանոններ</div>
                      <div className="grid grid-cols-4 gap-1">
                        {["decir", "hacer", "ir", "ser", "venir"].map((v) => (
                          <button
                            key={v}
                            onClick={() => setConjVerb(v)}
                            className={`py-2 px-0.5 text-xs rounded-lg font-mono font-bold border transition-all ${conjVerb === v ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
                          >
                            {v}
                          </button>
                        ))}
                      </div>

                      <div className="font-semibold text-[11px] text-slate-400 mt-2">Վերադարձականներ</div>
                      <div className="grid grid-cols-3 gap-1">
                        {["lavarse", "sentarse", "levantarse"].map((v) => (
                          <button
                            key={v}
                            onClick={() => setConjVerb(v)}
                            className={`py-2 px-1 text-[11px] rounded-lg font-mono font-bold border transition-all ${conjVerb === v ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"}`}
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">2. Ընտրեք Դիմելաձևը</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { id: "tú", label: "tú (դու)", desc: "ոչ պաշտոնական" },
                        { id: "vosotros", label: "vosotros (դուք)", desc: "ոչ պաշտոնական Իսպանիայում" },
                        { id: "Usted", label: "Usted (Դուք)", desc: "հարգալից 1 հոգի" },
                        { id: "Ustedes", label: "Ustedes (Դուք)", desc: "հարգալից մի քանի հոգի" }
                      ].map((p) => (
                        <button
                          key={p.id}
                          onClick={() => setConjPronoun(p.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            conjPronoun === p.id
                              ? "border-amber-600 bg-amber-50/50 ring-1 ring-amber-500"
                              : "border-slate-200 bg-white hover:bg-slate-50"
                          }`}
                        >
                          <div className="text-xs font-bold text-slate-900">{p.label}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">{p.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right outcome cards */}
                <div className="md:col-span-2 space-y-4">
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-xs font-bold text-slate-400 font-mono block">ԲԱՅԻ ՏԵՍԱԿԸ</span>
                        <span className="text-sm font-bold text-slate-700 capitalize font-mono">{conjVerb}</span>
                      </div>
                      <div className="bg-white px-3 py-1 rounded-full text-xs font-semibold text-slate-600 border border-slate-200">
                        {currentConjInfo.translation}
                      </div>
                    </div>

                    {/* Dual Result layout */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Positive result block */}
                      <div className="bg-white p-4 rounded-xl shadow-xs border border-amber-200 relative overflow-hidden flex flex-col justify-between">
                        <div className="absolute top-0 right-0 bg-amber-50 text-amber-700 font-mono text-[9px] px-2 py-0.5 rounded-bl uppercase font-black">
                          ԴՐԱԿԱՆ
                        </div>
                        <div>
                          <div className="text-slate-400 text-[10px] uppercase font-semibold">Imperativo Afirmativo</div>
                          <div className="text-3xl font-black text-amber-705 mt-2 font-mono text-amber-800 tracking-tight">
                            {currentConjInfo.positive}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-xs text-slate-500">Արտասանել իսպաներեն</span>
                          <button
                            onClick={() => speakSpanish(currentConjInfo.positive)}
                            className="p-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-lg active:scale-90 transition-all shadow-xs"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Negative result block */}
                      <div className="bg-white p-4 rounded-xl shadow-xs border border-red-200 relative overflow-hidden flex flex-col justify-between">
                        <div className="absolute top-0 right-0 bg-red-50 text-red-700 font-mono text-[9px] px-2 py-0.5 rounded-bl uppercase font-black">
                          ԺԽՏԱԿԱՆ
                        </div>
                        <div>
                          <div className="text-slate-400 text-[10px] uppercase font-semibold">Imperativo Negativo</div>
                          <div className="text-3xl font-black text-red-705 mt-2 font-mono text-red-800 tracking-tight">
                            {currentConjInfo.negative}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-xs text-slate-500">Արտասանել իսպաներեն</span>
                          <button
                            onClick={() => speakSpanish(currentConjInfo.negative)}
                            className="p-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg active:scale-90 transition-all shadow-xs"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                    </div>

                    {/* Explanatory and analytical tip based on conjugation */}
                    <div className="bg-white/80 p-4 rounded-xl border border-slate-200/60 mt-4">
                      <div className="flex items-start gap-2.5">
                        <BookOpenCheck className="w-4 h-4 text-slate-600 mt-0.5" />
                        <div>
                          <h4 className="font-bold text-xs text-slate-700 uppercase tracking-widest">Կանոն և բացատրություն</h4>
                          <p className="text-xs text-slate-600 leading-relaxed mt-1">
                            {currentConjInfo.tip}
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: 6 INTERACTIVE TRAINERS */}
        {activeTab === "trainers" && (
          <div className="space-y-6">
            
            {/* Trainers horizontal quick-switch selector */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 1, name: "Խաղ 1: Կանոնավոր բայեր", desc: "hablar, comer, vivir" },
                { id: 2, name: "Խաղ 2: Անկանոններ", desc: "di, haz, ve, ser" },
                { id: 3, name: "Խաղ 3: Վերադարձականներ", desc: "lávate, sentarse" },
                { id: 4, name: "Խաղ 4: Կրկնակի դերանուն", desc: "dámelo, dáselo" },
                { id: 5, name: "Խաղ 5: Դրական vs Ժխտական", desc: "no lo compres" },
                { id: 6, name: "Խաղ 6: Երկխոսություն", desc: "Կառլոս և Լուիսա" }
              ].map((tr) => (
                <button
                  key={tr.id}
                  onClick={() => startTrainer(tr.id)}
                  className={`flex-1 min-w-[200px] text-left p-3 rounded-2xl border transition-all ${
                    activeTrainer === tr.id
                      ? "border-amber-600 bg-amber-50/10 ring-2 ring-amber-500/20"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-400">0{tr.id}</span>
                    {completedTrainers[tr.id] && (
                      <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                        <Check className="w-3 h-3" /> Ավարտված
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{tr.name}</h4>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">{tr.desc}</p>
                </button>
              ))}
            </div>

            {/* Trainer 6 Dialogue Builder Layout */}
            {activeTrainer === 6 ? (
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                  <div>
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-wider font-mono">Փուլային Խոսակցություն</span>
                    <h3 className="text-xl font-black text-slate-950">Խաղ 6: Իրական երկխոսություն (Կառլոս և Լուիսա)</h3>
                  </div>
                  <div className="text-xs font-mono text-slate-400 bg-slate-50 px-3 py-1 rounded-full">
                    Քայլ {dialogueStep + 1} / {dialogueLessons.length}
                  </div>
                </div>

                {dialogueFinished ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12 max-w-md mx-auto"
                  >
                    <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Award className="w-12 h-12" />
                    </div>
                    <h4 className="text-2xl font-black text-slate-900">Շնորհավորո՜ւմ ենք</h4>
                    <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                      Դուք հաջողությամբ ավարտեցիք Կառլոսի և Լուիսայի փոքր խոսակցության բոլոր քայլերը։ Ձեր ճիշտ պատասխանները՝ <strong>{dialogueScore} / {dialogueLessons.length}</strong>:
                    </p>
                    <button
                      onClick={() => startTrainer(6)}
                      className="mt-6 bg-slate-900 text-white font-bold text-xs px-6 py-3 rounded-xl hover:bg-slate-800 active:scale-95 transition-all w-full"
                    >
                      Կրկին Փորձել
                    </button>
                  </motion.div>
                ) : (
                  <div className="space-y-6">
                    {/* Scene context banner */}
                    <div className="p-3.5 bg-slate-100/80 rounded-xl text-xs text-slate-600 italic">
                      🎬 <strong>Իրավիճակ՝</strong> Լուիսան Կառլոսին հանձնարարություններ է տալիս։ Լրացրու բաց թողնված տեքստը իսպաներենով՝ համապատասխան հայերեն թարգմանությանը։
                    </div>

                    {/* Chat Bubble Simulation */}
                    <div className="space-y-4">
                      {dialogueLessons.slice(0, dialogueStep + 1).map((node, idx) => {
                        const isCurrent = idx === dialogueStep;
                        return (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: node.character === "Lucía" ? -10 : 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`flex flex-col ${node.character === "Lucía" ? "items-start" : "items-end"}`}
                          >
                            <span className="text-[10px] font-mono uppercase text-slate-400 px-1 mb-0.5">{node.character}</span>
                            <div className={`p-4 rounded-2xl max-w-lg shadow-xs ${
                              node.character === "Lucía"
                                ? "bg-amber-50 text-slate-900 rounded-tl-none border border-amber-100"
                                : "bg-blue-50 text-slate-900 rounded-tr-none border border-blue-100"
                            }`}>
                              
                              {/* If current step, show template with blank line; else show correct text */}
                              {isCurrent && !dialogueChecked ? (
                                <p className="font-mono font-bold text-base">
                                  {node.dialogueSpTemplate.replace("_____", "______")}
                                </p>
                              ) : (
                                <p className="font-mono font-bold text-base text-amber-900">
                                  {node.dialogueSpTemplate.replace("_____", node.correctAnswer)}
                                </p>
                              )}

                              <p className="text-xs text-slate-500 mt-2 italic border-t border-slate-200/60 pt-1.5">
                                🇦🇲 {node.dialogueArm}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Interactive choice selector */}
                    {!dialogueChecked ? (
                      <div className="space-y-3 pt-4 border-t border-slate-100">
                        <label className="text-xs font-bold text-slate-400 uppercase">Ընտրեք ճիշտ տարբերակը բացատրությանը համապատասխան՝</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {dialogueLessons[dialogueStep].options.map((opt) => (
                            <button
                              key={opt}
                              onClick={() => handleDialogueOptionSelect(opt)}
                              className={`p-3 text-sm font-mono font-bold rounded-xl border text-center transition-all ${
                                dialogueSelected === opt
                                  ? "border-amber-600 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20"
                                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={handleDialogueCheck}
                          disabled={!dialogueSelected}
                          className="w-full mt-4 py-3 text-xs bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-slate-900 text-white font-bold rounded-xl active:scale-98 transition-all"
                        >
                          Ստուգել պատասխանը
                        </button>
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-5 rounded-2xl border mt-4 ${
                          dialogueSuccess
                            ? "bg-emerald-50 border-emerald-250 text-emerald-950"
                            : "bg-red-50 border-red-250 text-red-950"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-black text-sm mb-1">
                          {dialogueSuccess ? (
                            <>
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              <span>Ճիշտ է։ ¡Bravo!</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-5 h-5 text-red-650 text-red-600" />
                              <span>Սխալ է։ Ճիշտ պատասխանն էր՝ «{dialogueLessons[dialogueStep].correctAnswer}»</span>
                            </>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed mt-2">
                          <strong>Բացատրություն՝</strong> {dialogueLessons[dialogueStep].explanation}
                        </p>

                        <button
                          onClick={handleDialogueNext}
                          className="mt-4 bg-slate-900 hover:bg-slate-800 text-white py-2.5 px-6 rounded-xl font-bold text-xs"
                        >
                          {dialogueStep + 1 === dialogueLessons.length ? "Ավարտել խաղը" : "Հաջորդ քայլը"}
                        </button>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Standard Quiz Trainer template for Trainers 1 to 5 */
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
                
                {/* Score and Header top bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 mb-6 gap-3">
                  <div>
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-wider font-mono">ՄԱՐԶԻՉ 0{activeTrainer}</span>
                    <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                      {activeTrainer === 1 && "Կանոնավոր բայերի խոնարհում (AR, ER, IR)"}
                      {activeTrainer === 2 && "Անկանոն բայերի մրցավազք (tú ձև)"}
                      {activeTrainer === 3 && "Վերադարձական բայեր և շեշտադրում"}
                      {activeTrainer === 4 && "Կրկնակի դերանուններ և se lo կանոնը"}
                      {activeTrainer === 5 && "Դրական և ժխտական հրամայականներ"}
                    </h3>
                  </div>

                  {/* Progress tracker */}
                  {!trainerCompleted && (
                    <div className="text-xs font-mono font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full self-start sm:self-center">
                      Հարց՝ {currentQuestionIndex + 1} / {currentTrainerQuestions.length}
                    </div>
                  )}
                </div>

                {trainerCompleted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-10 max-w-sm mx-auto"
                  >
                    <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Award className="w-8 h-8" />
                    </div>
                    <h4 className="text-xl font-black text-slate-900">Փուլն ավարտվեց։</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Դուք պատասխանեցիք բոլոր հարցերին։
                    </p>

                    <div className="bg-slate-50 p-4 rounded-xl mt-4 space-y-2 border border-slate-150">
                      <div className="flex justify-between text-xs font-mono">
                        <span>Ճիշտ պատասխաններ՝</span>
                        <span className="font-bold text-emerald-600">{score}</span>
                      </div>
                      <div className="flex justify-between text-xs font-mono">
                        <span>Սխալ պատասխաններ՝</span>
                        <span className="font-bold text-red-500">{wrongAnswersCount}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-6">
                      <button
                        onClick={() => startTrainer(activeTrainer)}
                        className="py-2.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 font-bold rounded-xl"
                      >
                        Նորից Անցնել
                      </button>
                      <button
                        onClick={() => {
                          if (activeTrainer < 5) {
                            startTrainer(activeTrainer + 1);
                          } else {
                            setActiveTab("theory");
                          }
                        }}
                        className="py-2.5 text-xs text-white bg-slate-900 hover:bg-slate-800 font-bold rounded-xl"
                      >
                        Հաջորդ Խաղը
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <div className="space-y-6">
                    {/* Prompt section with Armenian meaning */}
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-150/75">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-bold">Թարգմանիր / Ընտրիր հրամանը՝</span>
                      <h4 className="text-lg font-bold text-slate-900 mt-1.5 leading-snug">
                        {currentTrainerQuestions[currentQuestionIndex].prompt}
                      </h4>
                      {currentTrainerQuestions[currentQuestionIndex].hint && (
                        <p className="text-xs text-amber-700 mt-2 font-medium">
                          💡 {currentTrainerQuestions[currentQuestionIndex].hint}
                        </p>
                      )}
                    </div>

                    {/* Option chooser layout */}
                    <div className="grid grid-cols-1 gap-2">
                      {currentTrainerQuestions[currentQuestionIndex].options.map((option) => {
                        const isSelected = selectedOption === option;
                        const isThisCorrect = option === currentTrainerQuestions[currentQuestionIndex].correctAnswer;
                        
                        let optionStyle = "border-slate-200 bg-white hover:bg-slate-50 text-slate-800";
                        if (isSelected && !isAnswerChecked) {
                          optionStyle = "border-amber-600 bg-amber-50/50 ring-2 ring-amber-500/20 text-slate-900";
                        } else if (isAnswerChecked) {
                          if (isThisCorrect) {
                            optionStyle = "border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold";
                          } else if (isSelected) {
                            optionStyle = "border-red-400 bg-red-50 text-red-950";
                          }
                        }

                        return (
                          <button
                            key={option}
                            onClick={() => handleOptionSelect(option)}
                            disabled={isAnswerChecked}
                            className={`p-4 rounded-xl border text-left text-sm font-mono tracking-tight transition-all flex items-center justify-between ${optionStyle}`}
                          >
                            <span>{option}</span>
                            {isAnswerChecked && isThisCorrect && (
                              <CheckCircle2 className="w-5 h-5 text-emerald-650 shrink-0 text-emerald-600" />
                            )}
                            {isAnswerChecked && isSelected && !isThisCorrect && (
                              <XCircle className="w-5 h-5 text-red-650 shrink-0 text-red-600" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Check / Next Action buttons */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                      {!isAnswerChecked ? (
                        <button
                          onClick={handleCheckAnswer}
                          disabled={selectedOption === null}
                          className="w-full py-3 text-xs bg-slate-900 hover:bg-slate-800 disabled:opacity-45 disabled:hover:bg-slate-900 text-white font-bold rounded-xl active:scale-98 transition-all"
                        >
                          Ստուգել պատասխանը
                        </button>
                      ) : (
                        <button
                          onClick={handleNextQuestion}
                          className="w-full py-3 text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl active:scale-98 transition-all"
                        >
                          {currentQuestionIndex + 1 === currentTrainerQuestions.length ? "Տեսնել արդյունքը" : "Հաջորդ հարցը"}
                        </button>
                      )}
                    </div>

                    {/* Feedback explanations for trainers */}
                    {isAnswerChecked && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-xl text-xs leading-relaxed ${
                          isCorrect ? "bg-emerald-50/70 text-emerald-900" : "bg-red-50/70 text-red-900"
                        }`}
                      >
                        <strong>{isCorrect ? "🎉 Ճիշտ է։" : "❌ Սխալ է պատասխանը։"}</strong>
                        <p className="mt-1">
                          {currentTrainerQuestions[currentQuestionIndex].explanation}
                        </p>
                      </motion.div>
                    )}

                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Decorative footer */}
      <footer className="max-w-5xl mx-auto px-4 mt-12 text-center text-xs text-slate-400">
        <p>© 2026 Իսպաներենի Imperativo եղանակի ակադեմիա: Մշակված է հայախոս սովորողների համար:</p>
      </footer>
    </div>
  );
}
