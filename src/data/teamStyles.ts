export type TeamNumber = 1 | 2 | 3;

export interface TeamStyleConfig {
  label: string;
  dot: string;
  dotGlow: string;
  header: string;
  divider: string;
  accent: string;
  badge: string;
  badgeFull: string;
  tickFilled: string;
  spotlight: string;
  emptyHoverClass: string;
  slotNumHover: string;
  cardClass: string;
  cardFullClass: string;
}

export const TEAM_STYLES: Record<TeamNumber, TeamStyleConfig> = {
  1: {
    label: 'Đội 1',
    dot: 'bg-rose-400',
    dotGlow: 'shadow-[0_0_10px_rgba(251,113,133,0.9),0_0_22px_rgba(251,113,133,0.45)]',
    header: 'bg-gradient-to-r from-rose-500/12 via-rose-500/5 to-transparent border-rose-500/15',
    divider: 'bg-gradient-to-r from-rose-400/45 via-rose-400/15 to-transparent',
    accent: 'text-rose-300',
    badge: 'border-rose-500/25 text-rose-300 bg-rose-500/8',
    badgeFull: 'border-rose-400/50 text-rose-200 bg-rose-500/20 shadow-[0_0_16px_rgba(244,63,94,0.28)]',
    tickFilled: 'bg-gradient-to-r from-rose-500 to-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.6)]',
    spotlight: 'rgba(244, 63, 94, 0.09)',
    emptyHoverClass: 'slot-empty-1',
    slotNumHover: 'group-hover:text-rose-300/70',
    cardClass: 'card-team-1',
    cardFullClass: 'card-team-1-full',
  },
  2: {
    label: 'Đội 2',
    dot: 'bg-sky-400',
    dotGlow: 'shadow-[0_0_10px_rgba(56,189,248,0.9),0_0_22px_rgba(56,189,248,0.45)]',
    header: 'bg-gradient-to-r from-sky-500/12 via-sky-500/5 to-transparent border-sky-500/15',
    divider: 'bg-gradient-to-r from-sky-400/45 via-sky-400/15 to-transparent',
    accent: 'text-sky-300',
    badge: 'border-sky-500/25 text-sky-300 bg-sky-500/8',
    badgeFull: 'border-sky-400/50 text-sky-200 bg-sky-500/20 shadow-[0_0_16px_rgba(56,189,248,0.28)]',
    tickFilled: 'bg-gradient-to-r from-sky-500 to-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]',
    spotlight: 'rgba(56, 189, 248, 0.09)',
    emptyHoverClass: 'slot-empty-2',
    slotNumHover: 'group-hover:text-sky-300/70',
    cardClass: 'card-team-2',
    cardFullClass: 'card-team-2-full',
  },
  3: {
    label: 'Lốp',
    dot: 'bg-amber-400',
    dotGlow: 'shadow-[0_0_10px_rgba(251,191,36,0.9),0_0_22px_rgba(251,191,36,0.45)]',
    header: 'bg-gradient-to-r from-amber-500/12 via-amber-500/5 to-transparent border-amber-500/15',
    divider: 'bg-gradient-to-r from-amber-400/45 via-amber-400/15 to-transparent',
    accent: 'text-amber-300',
    badge: 'border-amber-500/25 text-amber-300 bg-amber-500/8',
    badgeFull: 'border-amber-400/50 text-amber-200 bg-amber-500/20 shadow-[0_0_16px_rgba(245,158,11,0.28)]',
    tickFilled: 'bg-gradient-to-r from-amber-500 to-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.6)]',
    spotlight: 'rgba(245, 158, 11, 0.09)',
    emptyHoverClass: 'slot-empty-3',
    slotNumHover: 'group-hover:text-amber-300/70',
    cardClass: 'card-team-3',
    cardFullClass: 'card-team-3',
  },
};
