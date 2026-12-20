import { SiteTheme } from '../types';

export interface ThemeMeta {
  id: SiteTheme;
  label: string;
  shortDesc: string;
  emoji: string;
  btnClass: string;
  orb1: string;
  orb2: string;
  orb3: string;
  teamIcons: [string, string, string];
  celebrationEmoji: [string, string];
}

export const SITE_THEMES: ThemeMeta[] = [
  {
    id: 'default',
    label: 'Mặc định',
    shortDesc: 'Tắt hiệu ứng mùa lễ',
    emoji: '✨',
    btnClass: 'bg-white/[0.04] border-white/[0.07] text-slate-300 hover:text-white',
    orb1: 'bg-indigo-600/10',
    orb2: 'bg-violet-600/8',
    orb3: 'bg-cyan-600/7',
    teamIcons: ['', '', ''],
    celebrationEmoji: ['✨', '⭐'],
  },
  {
    id: 'noel',
    label: 'Noel',
    shortDesc: 'Tuyết rơi mùa Giáng Sinh',
    emoji: '❄️',
    btnClass: 'bg-sky-500/15 border-sky-400/35 text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.22)]',
    orb1: 'bg-rose-600/8',
    orb2: 'bg-emerald-500/7',
    orb3: 'bg-cyan-600/7',
    teamIcons: ['🎄', '❄️', '🎁'],
    celebrationEmoji: ['❄️', '🎄'],
  },
  {
    id: 'tet',
    label: 'Tết',
    shortDesc: 'Hoa mai, hoa đào rơi',
    emoji: '🌸',
    btnClass: 'bg-amber-500/15 border-amber-400/35 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.22)]',
    orb1: 'bg-amber-500/9',
    orb2: 'bg-rose-500/8',
    orb3: 'bg-red-500/7',
    teamIcons: ['🏮', '🌸', '🧧'],
    celebrationEmoji: ['🌸', '🧧'],
  },
  {
    id: 'valentine',
    label: 'Valentine',
    shortDesc: 'Trái tim hồng bay nhẹ',
    emoji: '💖',
    btnClass: 'bg-pink-500/15 border-pink-400/35 text-pink-200 shadow-[0_0_14px_rgba(244,114,182,0.22)]',
    orb1: 'bg-pink-600/10',
    orb2: 'bg-rose-500/8',
    orb3: 'bg-fuchsia-600/7',
    teamIcons: ['💖', '🌹', '💌'],
    celebrationEmoji: ['💖', '🌹'],
  },
  {
    id: 'trungthu',
    label: 'Trung Thu',
    shortDesc: 'Đèn lồng & ánh trăng vàng',
    emoji: '🏮',
    btnClass: 'bg-orange-500/15 border-orange-400/35 text-orange-200 shadow-[0_0_14px_rgba(251,146,60,0.22)]',
    orb1: 'bg-amber-500/10',
    orb2: 'bg-orange-500/8',
    orb3: 'bg-yellow-500/6',
    teamIcons: ['🌕', '🏮', '🐇'],
    celebrationEmoji: ['🏮', '🌕'],
  },
  {
    id: 'halloween',
    label: 'Halloween',
    shortDesc: 'Đom đóm tím cam & bí ngô',
    emoji: '🎃',
    btnClass: 'bg-purple-500/15 border-purple-400/35 text-purple-200 shadow-[0_0_14px_rgba(192,132,252,0.22)]',
    orb1: 'bg-orange-600/9',
    orb2: 'bg-purple-600/10',
    orb3: 'bg-violet-700/8',
    teamIcons: ['🎃', '👻', '🦇'],
    celebrationEmoji: ['🎃', '✨'],
  },
  {
    id: 'quockhanh',
    label: 'Quốc Khánh 2/9',
    shortDesc: 'Sao vàng rực rỡ',
    emoji: '⭐',
    btnClass: 'bg-red-500/15 border-red-400/35 text-amber-200 shadow-[0_0_14px_rgba(239,68,68,0.24)]',
    orb1: 'bg-red-600/10',
    orb2: 'bg-amber-500/8',
    orb3: 'bg-red-500/6',
    teamIcons: ['🇻🇳', '⭐', '🎊'],
    celebrationEmoji: ['⭐', '🎊'],
  },
];

export const THEME_MAP: Record<SiteTheme, ThemeMeta> = SITE_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SiteTheme, ThemeMeta>
);

export function normalizeTheme(value?: string | null): SiteTheme {
  if (value && value in THEME_MAP) return value as SiteTheme;
  return 'default';
}
