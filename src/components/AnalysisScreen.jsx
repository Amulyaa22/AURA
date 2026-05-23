import { motion } from 'framer-motion';
import { ChevronRight, Target, Brain, Activity, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const AnalysisScreen = ({ answers, onContinue }) => {
  const total = answers.length;
  const correct = answers.filter(a => a.correct).length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  
  // Group results by tech
  const techPerformance = answers.reduce((acc, curr) => {
    if (!acc[curr.tech]) {
      acc[curr.tech] = { total: 0, correct: 0, name: curr.tech };
    }
    acc[curr.tech].total++;
    if (curr.correct) acc[curr.tech].correct++;
    return acc;
  }, {});

  const getSkillTier = (score) => {
    if (score >= 85) return { level: 'V', label: 'Architect' };
    if (score >= 65) return { level: 'IV', label: 'Specialist' };
    if (score >= 40) return { level: 'III', label: 'Practitioner' };
    if (score >= 20) return { level: 'II', label: 'Associate' };
    return { level: 'I', label: 'Novice' };
  };

  const skill = getSkillTier(accuracy);

  return (
    <div className="min-h-screen py-24 px-6 relative z-10 flex flex-col items-center font-sans text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-6xl w-full"
      >
        <span className="text-xs font-mono tracking-[0.6em] text-cyan/70 uppercase mb-8 block">
          Assessment Complete // Diagnostic
        </span>

        <div className="mb-20">
          <h2 className="text-8xl md:text-[120px] font-display font-black text-white tracking-tighter uppercase leading-none mb-4">
            {accuracy}<span className="text-white/20">%</span>
          </h2>
          <p className="text-xl md:text-2xl font-light text-white/40 uppercase tracking-[0.2em]">
            Tier: <span className="text-white">{skill.level}</span> — {skill.label}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-24 text-left border-t border-white/5 pt-12">
          {Object.entries(techPerformance).map(([tech, perf], idx) => (
            <div key={tech} className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-xs font-mono text-white/40 uppercase tracking-widest">{perf.name}</span>
                <span className="text-sm font-light text-white/60">{Math.round((perf.correct / perf.total) * 100)}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(perf.correct / perf.total) * 100}%` }}
                  transition={{ delay: 0.5 + idx * 0.1, duration: 1 }}
                  className="h-full bg-cyan/50"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Detailed Review Section */}
        <div className="mb-24 text-left">
          <h3 className="text-2xl font-display font-black text-white uppercase tracking-tighter mb-12 border-b border-white/10 pb-4 flex items-center gap-4">
            <Activity size={24} className="text-cyan" />
            Performance Review
          </h3>
          
          <div className="space-y-8">
            {answers.map((answer, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
                className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 hover:bg-white/[0.04] transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-6 mb-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 text-white/40 uppercase">
                        Question {idx + 1}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-cyan/20 text-cyan/60 uppercase">
                        {answer.tech}
                      </span>
                    </div>
                    <h4 className="text-xl text-white/90 font-light leading-relaxed">
                      {answer.question}
                    </h4>
                  </div>
                  <div className="shrink-0 pt-1">
                    {answer.correct ? (
                      <div className="flex items-center gap-2 text-green-400 font-mono text-[10px] uppercase tracking-widest bg-green-400/5 px-3 py-1.5 rounded-full border border-green-400/20">
                        <CheckCircle2 size={14} /> Correct
                      </div>
                    ) : answer.skipped ? (
                      <div className="flex items-center gap-2 text-white/30 font-mono text-[10px] uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                        <AlertCircle size={14} /> Skipped
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-red-400 font-mono text-[10px] uppercase tracking-widest bg-red-400/5 px-3 py-1.5 rounded-full border border-red-400/20">
                        <XCircle size={14} /> Incorrect
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                    <p className="text-[10px] font-mono text-white/20 uppercase mb-2 tracking-widest">Your Selection</p>
                    <p className={`text-sm ${answer.correct ? 'text-green-400/80' : 'text-red-400/80'}`}>
                      {answer.selected === -2 ? 'No Answer (Skipped)' : answer.selected === -1 ? 'Time Expired' : answer.options[answer.selected]}
                    </p>
                  </div>
                  {!answer.correct && (
                    <div className="p-4 rounded-xl bg-cyan/5 border border-cyan/10">
                      <p className="text-[10px] font-mono text-cyan/40 uppercase mb-2 tracking-widest">Correct Answer</p>
                      <p className="text-sm text-cyan-400/80">
                        {answer.options[answer.correctIndex]}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onContinue}
          className="group relative px-16 py-6 rounded-full bg-white text-black font-bold tracking-[0.2em] uppercase text-xs overflow-hidden transition-all duration-500"
        >
          <span className="relative z-10 flex items-center gap-4">
            Projected Roadmap
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </span>
          <div className="absolute inset-0 bg-cyan opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </motion.button>
      </motion.div>
    </div>
  );
};

export default AnalysisScreen;
