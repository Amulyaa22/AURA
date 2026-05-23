import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { getQuestionsByTechnologies, formatQuestionsForEngine, getTechNameById } from '../data/dataset';

const QuestionEngine = ({ techs, domain, onComplete, onBack }) => {
  const [questions, setQuestions] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [dynamicLimit, setDynamicLimit] = useState(5);

  useEffect(() => {
    try {
      if (!techs || techs.length === 0) return;
      // Fetch a larger pool of questions (up to 10 per technology)
      const rawQuestions = getQuestionsByTechnologies(techs, 10);
      if (!rawQuestions || rawQuestions.length === 0) {
        console.warn("QuestionEngine: no questions returned from getQuestionsByTechnologies for techs:", techs);
      }
      const formattedQuestions = formatQuestionsForEngine(rawQuestions).map(q => ({
        ...q,
        question: q.text || q.question,
        tech: q.technologyId
      }));
      setQuestions(formattedQuestions);
      
      // Ensure we have at least 5 questions if possible, otherwise use what we have
      setDynamicLimit(Math.min(5, formattedQuestions.length));
    } catch (err) {
      console.error("Error formatting questions in QuestionEngine:", err);
      setLoadError(err.message || String(err));
    }
  }, [techs]);

  useEffect(() => {
    if (timeLeft > 0 && !isAnalyzing && selectedOption === null) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && selectedOption === null) {
      handleOptionSelect(-1);
    }
  }, [timeLeft, isAnalyzing, selectedOption]);

  const handleSkip = useCallback(() => {
    if (selectedOption !== null || questions.length === 0) return;
    setSelectedOption(-2);
    setIsAnalyzing(true);
    setTimeout(() => {
      const newAnswer = {
        questionId: questions[currentIndex].id,
        question: questions[currentIndex].question,
        options: questions[currentIndex].options,
        correctIndex: questions[currentIndex].correctAnswer,
        selected: -2,
        correct: false,
        skipped: true,
        difficulty: questions[currentIndex].difficulty,
        tech: questions[currentIndex].tech
      };
      const updatedAnswers = [...answers, newAnswer];
      setAnswers(updatedAnswers);
      setIsAnalyzing(false);
      setTimeout(() => {
        if (currentIndex < dynamicLimit - 1) {
          setCurrentIndex(prev => prev + 1);
          setSelectedOption(null);
          setTimeLeft(60);
        } else {
          onComplete(updatedAnswers);
        }
      }, 400);
    }, 600);
  }, [selectedOption, questions, currentIndex, answers, onComplete, dynamicLimit]);

  const handleOptionSelect = useCallback((optionIndex) => {
    if (selectedOption !== null || questions.length === 0) return;
    setSelectedOption(optionIndex);
    setIsAnalyzing(true);
    
    setTimeout(() => {
      const isCorrect = optionIndex === questions[currentIndex].correctAnswer;
      const newAnswer = { 
        questionId: questions[currentIndex].id,
        question: questions[currentIndex].question,
        options: questions[currentIndex].options,
        correctIndex: questions[currentIndex].correctAnswer,
        selected: optionIndex,
        correct: isCorrect,
        difficulty: questions[currentIndex].difficulty,
        tech: questions[currentIndex].tech
      };
      
      const updatedAnswers = [...answers, newAnswer];
      setAnswers(updatedAnswers);
      setIsAnalyzing(false);
      
      // Calculate accuracy to determine if we should ask more questions
      const correctCount = updatedAnswers.filter(a => a.correct).length;
      const currentAccuracy = correctCount / updatedAnswers.length;
      
      setTimeout(() => {
        let newLimit = dynamicLimit;
        
        // Adaptive logic: If the user is doing well (accuracy >= 80%), 
        // and we're at the current limit, increase the limit by 2, 
        // up to the total available questions in the pool.
        if (currentAccuracy >= 0.8 && (currentIndex + 1) >= dynamicLimit && dynamicLimit < questions.length) {
          newLimit = Math.min(questions.length, dynamicLimit + 2);
          setDynamicLimit(newLimit);
        }

        if (currentIndex < newLimit - 1) {
          setCurrentIndex(prev => prev + 1);
          setSelectedOption(null);
          setTimeLeft(60);
        } else {
          onComplete(updatedAnswers);
        }
      }, 600);
    }, 1200);
  }, [selectedOption, questions, currentIndex, answers, onComplete, dynamicLimit]);

  if (questions.length === 0) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center px-6 relative z-20 font-sans text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white/[0.02] border border-white/5 p-12 rounded-[2rem] backdrop-blur-xl"
        >
          <div className="w-16 h-16 rounded-full border border-red-500/20 flex items-center justify-center mx-auto mb-8 text-red-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="12" y1="19" x2="12.01" y2="19"/></svg>
          </div>
          <h3 className="text-2xl font-display font-black text-white uppercase tracking-tighter mb-4">
            Test Loading Failed
          </h3>
          <p className="text-base text-white/50 font-mono mb-8 leading-relaxed">
            {loadError 
              ? `An error occurred: ${loadError}`
              : "Could not find or format assessment questions for the selected technology calibration."}
          </p>
          <div className="text-left bg-black/40 border border-white/5 p-4 rounded-xl mb-8 font-mono text-xs text-white/50 space-y-1">
            <div>Target Domain: {domain || 'None'}</div>
            <div>Selected Techs: {techs ? JSON.stringify(techs) : 'None'}</div>
          </div>
          <button
            onClick={onBack}
            className="w-full py-4 rounded-full bg-white text-black font-bold tracking-[0.2em] uppercase text-xs hover:bg-cyan hover:text-black transition-all duration-300"
          >
            Go Back & Recalibrate
          </button>
        </motion.div>
      </div>
    );
  }
  
  const currentQuestion = questions[currentIndex];

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-6 relative z-20 font-sans">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-5xl w-full"
      >
        {/* Minimal Progress/Time HUD */}
        <div className="flex justify-between items-center mb-24">
          <div className="flex items-center gap-6">
            {/* Back button */}
            {onBack && selectedOption === null && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={onBack}
                className="flex items-center gap-2 text-xs font-mono tracking-[0.4em] text-white/60 hover:text-cyan hover:scale-105 transition-all uppercase px-4 py-2 rounded-full border border-white/5 hover:border-cyan/30 hover:bg-cyan/5 group"
              >
                <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                Back
              </motion.button>
            )}
            <div className="flex flex-col opacity-40">
              <span className="text-xs font-mono tracking-[0.4em] uppercase mb-2">Sequence</span>
              <span className="text-xl font-display font-black text-white">
                0{currentIndex + 1} <span className="text-white/20">/ 0{dynamicLimit}</span>
              </span>
            </div>
          </div>

          {/* ── Creative circular countdown timer ── */}
          {(() => {
            const TOTAL = 60;
            const RADIUS = 26;
            const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
            const progress = timeLeft / TOTAL;
            const offset = CIRCUMFERENCE * (1 - progress);
            const isUrgent = timeLeft < 15;
            const isMid = timeLeft < 30;
            const ringColor = isUrgent ? '#ef4444' : isMid ? '#22d3ee' : 'rgba(255,255,255,0.7)';
            const glowColor = isUrgent ? 'rgba(239,68,68,0.6)' : isMid ? 'rgba(34,211,238,0.5)' : 'rgba(255,255,255,0.2)';
            return (
              <motion.div
                animate={isUrgent ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                transition={{ duration: 0.5, repeat: isUrgent ? Infinity : 0 }}
                className="relative flex items-center justify-center"
                style={{ width: 72, height: 72 }}
              >
                <svg width="72" height="72" style={{ transform: 'rotate(-90deg)' }}>
                  {/* Track ring */}
                  <circle
                    cx="36" cy="36" r={RADIUS}
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="2"
                  />
                  {/* Depleting arc */}
                  <circle
                    cx="36" cy="36" r={RADIUS}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={offset}
                    style={{
                      transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease',
                      filter: `drop-shadow(0 0 6px ${glowColor})`,
                    }}
                  />
                </svg>
                {/* Center number */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    className="font-mono font-bold leading-none"
                    style={{
                      fontSize: 15,
                      color: ringColor,
                      textShadow: `0 0 10px ${glowColor}`,
                      transition: 'color 0.5s ease',
                    }}
                  >
                    {timeLeft}
                  </span>
                  <span className="text-[11px] font-mono tracking-widest text-white/60 uppercase mt-0.5">sec</span>
                </div>
              </motion.div>
            );
          })()}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-20">
              {(() => {
                const text = currentQuestion.question || '';
                
                // If the question contains code blocks, parse them
                if (text.includes('```')) {
                  const parts = text.split(/(```[\s\S]*?```)/g);
                  return parts.map((part, index) => {
                    if (part.startsWith('```')) {
                      const code = part.replace(/^```[a-zA-Z]*\n?/g, '').replace(/```$/g, '').trim();
                      return (
                        <div key={index} className="mt-8 mb-8 p-6 bg-white/5 border border-white/10 rounded-lg overflow-x-auto">
                          <pre className="text-sm md:text-base font-mono text-white/90 normal-case tracking-normal whitespace-pre-wrap text-left">
                            <code>{code}</code>
                          </pre>
                        </div>
                      );
                    }
                    if (part.trim()) {
                      return (
                        <h2 key={index} className="text-4xl md:text-6xl font-display font-black text-white leading-tight uppercase tracking-tighter inline">
                          {part}
                        </h2>
                      );
                    }
                    return null;
                  });
                }
                
                // Otherwise just render as normal
                return (
                  <h2 className="text-4xl md:text-6xl font-display font-black text-white leading-tight uppercase tracking-tighter">
                    {text}
                  </h2>
                );
              })()}
            </div>

            <div className="space-y-4">
              {currentQuestion.options.map((option, idx) => (
                <motion.button
                  key={idx}
                  onClick={() => handleOptionSelect(idx)}
                  disabled={selectedOption !== null}
                  className={`group relative w-full py-9 px-12 flex items-center justify-between border-b transition-all duration-500 text-left
                    ${selectedOption === idx 
                      ? 'border-white text-white' 
                      : 'border-white/5 text-white/30 hover:border-white/20 hover:text-white/60'
                    }
                  `}
                >
                  <span className="text-xl md:text-2xl font-light tracking-wide">{option}</span>
                  <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-500
                    ${selectedOption === idx ? 'bg-white border-white' : 'border-white/10 group-hover:border-white/30'}
                  `}>
                    {selectedOption === idx && <div className="w-2 h-2 bg-black rounded-full" />}
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Don't Know / Skip */}
            {selectedOption === null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex justify-center mt-12"
              >
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleSkip}
                  className="flex items-center gap-3 px-8 py-3 rounded-full border border-white/8 text-white/40 hover:text-white/60 hover:border-white/20 transition-all duration-300 text-xs font-mono tracking-[0.35em] uppercase"
                >
                  <span className="w-3 h-px bg-white/20" />
                  Don&apos;t Know — Skip
                  <span className="w-3 h-px bg-white/20" />
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Simplified Analyzing Overlay */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-2xl flex items-center justify-center"
          >
            <div className="text-center">
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-24 h-24 rounded-full border border-white/20 flex items-center justify-center mb-8"
              >
                <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_20px_rgba(255,255,255,1)]" />
              </motion.div>
              <span className="text-xs font-mono tracking-[0.8em] text-white/60 uppercase">Processing</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuestionEngine;
