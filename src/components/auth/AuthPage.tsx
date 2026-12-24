import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const isRegister = mode === 'register';

  // Keep auth screen compact & centered
  React.useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; };
  }, []);

  return (
    <div className="relative min-h-screen h-screen bg-[#080a10] flex items-center justify-center p-4 overflow-hidden">
      {/* Ambient orbs + subtle grid matching main app */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-indigo-600/12 animate-soft-float"
          style={{ filter: 'blur(90px)' }}
        />
        <div
          className="absolute top-1/3 -right-24 h-[420px] w-[420px] rounded-full bg-rose-500/8"
          style={{ filter: 'blur(85px)' }}
        />
        <div
          className="absolute bottom-8 left-1/4 h-[380px] w-[380px] rounded-full bg-amber-500/6"
          style={{ filter: 'blur(95px)' }}
        />
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage:
              'linear-gradient(rgb(129 140 248) 1px, transparent 1px), linear-gradient(90deg, rgb(129 140 248) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`relative z-10 w-full transition-all duration-300 ${isRegister ? 'max-w-md' : 'max-w-sm'}`}
      >
        {/* Glass card container */}
        <div
          className="relative overflow-hidden rounded-3xl border border-white/[0.1] p-6 sm:p-7"
          style={{
            background: 'linear-gradient(165deg, rgba(14,18,32,0.84) 0%, rgba(8,10,18,0.92) 100%)',
            backdropFilter: 'blur(26px) saturate(180%)',
            WebkitBackdropFilter: 'blur(26px) saturate(180%)',
            boxShadow:
              '0 0 0 1px rgba(129,140,248,0.08), 0 32px 80px -12px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.07)',
          }}
        >
          {/* Glowing top edge line */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px]"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(251,191,36,0.5) 28%, rgba(244,114,182,0.45) 52%, rgba(129,140,248,0.55) 76%, transparent)',
            }}
          />

          {/* Logo & Brand */}
          <div className="flex flex-col items-center gap-2.5 mb-5 text-center">
            <div className="relative">
              <div
                className="absolute inset-0 rounded-full bg-amber-400/20 blur-xl"
                aria-hidden="true"
              />
              <motion.img
                src="/icon.png"
                alt="Tây Thiên Không Độ"
                className="relative h-14 w-14 object-contain"
                animate={{ rotate: [0, -7, 7, -4, 4, 0] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 4.5, ease: 'easeInOut' }}
                style={{ filter: 'drop-shadow(0 0 14px rgba(251,191,36,0.45))' }}
              />
            </div>

            <div className="flex flex-col items-center gap-1">
              <h1 className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-lg font-extrabold tracking-tight text-slate-100">
                <span className="text-lg leading-none drop-shadow-[0_0_8px_rgba(244,114,182,0.55)]" aria-hidden="true">🪷</span>
                <span>Tây Thiên Không Độ</span>
                <span
                  className="font-bold"
                  style={{
                    fontFamily: "'Noto Serif SC', serif",
                    background: 'linear-gradient(90deg, #fde68a 0%, #f9a8d4 50%, #c4b5fd 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  『西天不渡』
                </span>
              </h1>
              <p className="text-[11px] font-medium tracking-wider uppercase text-slate-500">
                Lịch Raid &amp; Xếp Đội Hình
              </p>
            </div>
          </div>

          {/* Tab switch with animated spring pill */}
          <div className="relative flex rounded-xl bg-white/[0.04] border border-white/[0.07] p-1 mb-5">
            <motion.div
              className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg bg-indigo-500/25 border border-indigo-400/35 shadow-[0_0_16px_rgba(99,102,241,0.2)]"
              animate={{ x: isRegister ? 'calc(100% + 4px)' : '0%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            />
            {(['login', 'register'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`relative flex-1 rounded-lg py-2 text-xs font-semibold transition-colors duration-200 z-10 ${
                  mode === tab ? 'text-indigo-200' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {tab === 'login' ? 'Đăng nhập' : 'Đăng ký'}
              </button>
            ))}
          </div>

          {/* Form area */}
          <div className="relative">
            <AnimatePresence initial={false} mode="wait" custom={isRegister ? 1 : -1}>
              <motion.div
                key={mode}
                custom={isRegister ? 1 : -1}
                initial={(dir) => ({ opacity: 0, x: dir > 0 ? 22 : -22 })}
                animate={{ opacity: 1, x: 0 }}
                exit={(dir) => ({ opacity: 0, x: dir > 0 ? -22 : 22 })}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {mode === 'login'
                  ? <LoginForm onSwitchToRegister={() => setMode('register')} />
                  : <RegisterForm onSwitchToLogin={() => setMode('login')} />
                }
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
