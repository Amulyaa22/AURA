import { motion } from 'framer-motion';
import { User, LogOut, ArrowLeft } from 'lucide-react';

const Navigation = ({ currentStep, onBack, onLogout, userProfile, showBack = true }) => {
  return (
    <>
      {/* Top Navigation Bar */}
      <motion.nav 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-8 pointer-events-none"
      >
        {/* Minimal Logo */}
        <div className="pointer-events-auto">
          <h1 className="text-xl font-display font-black tracking-[0.4em] text-white/90 leading-none">
            AURA
          </h1>
        </div>

        {/* Minimal Controls */}
        <div className="flex items-center gap-12 pointer-events-auto">
          {showBack && currentStep !== 'landing' && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-xs font-mono tracking-[0.4em] text-white/60 hover:text-cyan hover:scale-105 transition-all uppercase px-4 py-2 rounded-full border border-white/5 hover:border-cyan/30 hover:bg-cyan/5 group"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              Back
            </button>
          )}

          {userProfile && (
            <div className="flex items-center gap-8">
              <div className="flex flex-col items-end">
                <span className="text-xs font-mono tracking-[0.2em] text-white/80 uppercase">{userProfile.role}</span>
              </div>
              <button 
                onClick={onLogout}
                className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/5 transition-all duration-500 group relative shadow-lg shadow-black/20"
              >
                <LogOut size={18} />
                <div className="absolute top-full right-0 mt-4 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
                  <span className="text-xs font-mono tracking-[0.3em] text-red-400 uppercase whitespace-nowrap bg-black/80 px-3 py-1 rounded-md border border-red-500/20 backdrop-blur-sm">Disconnect</span>
                </div>
              </button>
            </div>
          )}
        </div>
      </motion.nav>
    </>
  );
};

export default Navigation;
