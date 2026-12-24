import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Eye, EyeOff, User, Lock, KeyRound, Copy, Check, ArrowLeft } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const REMEMBER_USER_KEY = 'ttkd_saved_username';
const REMEMBER_FLAG_KEY = 'ttkd_remember_login';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToRegister }) => {
  const [username, setUsername] = useState(() => {
    try { return localStorage.getItem(REMEMBER_USER_KEY) ?? ''; } catch { return ''; }
  });
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_FLAG_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Forgot password helper view
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotUsername, setForgotUsername] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const trimmed = username.toLowerCase().trim();
    const email = `${trimmed}@gmail.com`;

    const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
    if (signInErr) {
      setError('Tên tài khoản hoặc mật khẩu không đúng.');
      setLoading(false);
      return;
    }

    // Lưu tên đăng nhập (KHÔNG bao giờ lưu mật khẩu dạng plain-text)
    try {
      localStorage.setItem(REMEMBER_FLAG_KEY, remember ? '1' : '0');
      if (remember) {
        localStorage.setItem(REMEMBER_USER_KEY, trimmed);
      } else {
        localStorage.removeItem(REMEMBER_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }

    setLoading(false);
  };

  const resetMessage = forgotUsername.trim()
    ? `Nhờ Admin đặt lại mật khẩu giúp mình tài khoản: ${forgotUsername.trim()}`
    : 'Nhờ Admin đặt lại mật khẩu giúp mình tài khoản trên web Tây Thiên Không Độ với nhé!';

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(resetMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (forgotMode) {
    return (
      <motion.div
        key="forgot"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
        className="flex flex-col gap-3.5"
      >
        <div className="flex items-start gap-2.5 rounded-2xl bg-amber-500/[0.08] border border-amber-400/25 p-3.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/25">
            <KeyRound size={15} className="text-amber-300" />
          </div>
          <div className="text-xs leading-relaxed text-slate-300">
            <p className="font-bold text-amber-200 mb-0.5">Quên mật khẩu?</p>
            <p className="text-slate-400">
              Tài khoản trên web dùng <span className="text-slate-200 font-medium">tên tài khoản nội bộ</span> (không gắn email thật), nên bạn cần nhờ <span className="text-amber-300 font-semibold">Admin / S.Admin</span> cấp lại mật khẩu mới.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-400">Tên tài khoản của bạn</label>
          <div className="relative">
            <User size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={forgotUsername}
              onChange={(e) => setForgotUsername(e.target.value)}
              placeholder="Nhập tên tài khoản cần tìm lại..."
              className="w-full rounded-xl bg-white/[0.05] border border-white/[0.08] pl-9 pr-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 outline-none focus:border-amber-400/50 focus:bg-white/[0.07] transition-all"
            />
          </div>
        </div>

        <div className="rounded-xl bg-black/30 border border-white/[0.07] px-3 py-2.5 text-[11px] text-slate-300 leading-relaxed">
          {resetMessage}
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCopyMessage}
          className="flex items-center justify-center gap-2 rounded-xl bg-amber-500/20 border border-amber-400/35 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/28 transition-all"
        >
          {copied ? <Check size={14} className="text-emerald-300" /> : <Copy size={14} />}
          <span>{copied ? 'Đã copy! Gửi cho Admin trên Discord nhé' : 'Copy tin nhắn gửi Admin'}</span>
        </motion.button>

        <button
          type="button"
          onClick={() => setForgotMode(false)}
          className="flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-indigo-300 transition-colors pt-0.5"
        >
          <ArrowLeft size={13} />
          <span>Quay lại đăng nhập</span>
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-slate-400">Tên tài khoản</label>
        <div className="relative">
          <User size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Nhập tên tài khoản..."
            required
            title=""
            autoComplete="username"
            className="w-full rounded-xl bg-white/[0.05] border border-white/[0.08] pl-9 pr-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-600 outline-none focus:border-indigo-400/60 focus:bg-white/[0.08] focus:shadow-[0_0_16px_rgba(99,102,241,0.14)] transition-all"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-slate-400">Mật khẩu</label>
        <div className="relative">
          <Lock size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type={showPw ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu..."
            required
            autoComplete="current-password"
            className="w-full rounded-xl bg-white/[0.05] border border-white/[0.08] pl-9 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-600 outline-none focus:border-indigo-400/60 focus:bg-white/[0.08] focus:shadow-[0_0_16px_rgba(99,102,241,0.14)] transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
      </div>

      {/* Remember login + Forgot password */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-400 hover:text-slate-200 transition-colors">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-white/20 bg-white/5 accent-indigo-500 cursor-pointer"
          />
          <span>Lưu đăng nhập</span>
        </label>

        <button
          type="button"
          onClick={() => {
            setForgotUsername(username);
            setCopied(false);
            setForgotMode(true);
          }}
          className="text-indigo-400/90 hover:text-indigo-300 transition-colors font-medium"
        >
          Quên mật khẩu?
        </button>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <motion.button
        type="submit"
        disabled={loading}
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.98 }}
        className="btn-primary flex items-center justify-center gap-2 !rounded-xl py-2.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed mt-0.5"
      >
        {loading ? (
          <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
        ) : (
          <LogIn size={15} />
        )}
        <span>{loading ? 'Đang đăng nhập...' : 'Đăng nhập'}</span>
      </motion.button>

      <p className="text-center text-[11px] text-slate-500 pt-0.5">
        Chưa có tài khoản?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          Đăng ký ngay
        </button>
      </p>
    </form>
  );
};
