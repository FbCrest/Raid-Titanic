import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Users, Check, Snowflake, Plus } from 'lucide-react';
import { Raid, RaidSlot } from '../../lib/supabase';
import { useRaidSlots } from '../../hooks/useRaidSlots';
import { useAuth } from '../../context/AuthContext';
import { getClassById } from '../../data/classes';
import { ClassSelector } from '../ClassSelector';
import { RaidSettings, SiteTheme } from '../../types';
import { TEAM_STYLES, TeamNumber } from '../../data/teamStyles';
import { THEME_MAP } from '../../data/themes';

interface RaidViewProps {
  raid: Raid;
  isScreenshotMode?: boolean;
  settings?: RaidSettings;
  theme?: SiteTheme;
  addReserveSignal?: number;
  onReserveStateChange?: (hasReserve: boolean, adding: boolean) => void;
}

// Deterministic burst particles for 12/12 full roster celebration
const CELEBRATION_PARTICLES = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  const dist = 60 + (i % 3) * 28;
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - 18,
    delay: (i % 4) * 0.04,
    size: i % 2 === 0 ? 11 : 9,
  };
});

export const RaidView: React.FC<RaidViewProps> = ({
  raid, isScreenshotMode = false, settings, theme = 'default',
  addReserveSignal = 0, onReserveStateChange,
}) => {
  const {
    slots, loading,
    registerSlot, unregisterSlot, adminUpdateSlot, adminClearSlot,
    addReserveTeam, deleteReserveTeam, swapSlots,
  } = useRaidSlots(raid.id);
  const { profile, isAdmin } = useAuth();
  const [reserveError, setReserveError] = useState<string | null>(null);
  const [addingReserve, setAddingReserve] = useState(false);
  const [draggedSlotId, setDraggedSlotId] = useState<string | null>(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);

  const canDrag = !isScreenshotMode && isAdmin;

  // Touch drag refs (for mobile/tablet Admin)
  const containerRef = useRef<HTMLDivElement>(null);
  const touchDragIdRef = useRef<string | null>(null);
  const touchOverIdRef = useRef<string | null>(null);
  const swapSlotsRef = useRef(swapSlots);
  swapSlotsRef.current = swapSlots;

  const handleDragStart = (e: React.DragEvent, slotId: string) => {
    if (!canDrag) return;
    setDraggedSlotId(slotId);
    e.dataTransfer.setData('text/plain', slotId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, slotId: string) => {
    if (!canDrag || !draggedSlotId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSlotId !== slotId) setDragOverSlotId(slotId);
  };

  const handleDragEnd = () => {
    setDraggedSlotId(null);
    setDragOverSlotId(null);
  };

  const handleDrop = async (e: React.DragEvent, targetSlotId: string) => {
    if (!canDrag) return;
    e.preventDefault();
    const sourceSlotId = e.dataTransfer.getData('text/plain') || draggedSlotId;
    setDraggedSlotId(null);
    setDragOverSlotId(null);
    if (sourceSlotId && sourceSlotId !== targetSlotId) {
      await swapSlots(sourceSlotId, targetSlotId);
    }
  };

  const handleTouchStart = (slotId: string) => {
    if (!canDrag) return;
    touchDragIdRef.current = slotId;
    touchOverIdRef.current = null;
    setDraggedSlotId(slotId);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !canDrag) return;

    const onTouchMove = (e: TouchEvent) => {
      if (!touchDragIdRef.current) return;
      e.preventDefault();
      const touch = e.touches[0];
      const hit = document.elementFromPoint(touch.clientX, touch.clientY);
      const slotEl = hit?.closest('[data-slot-id]') as HTMLElement | null;
      const targetId = slotEl?.dataset.slotId ?? null;
      if (targetId && targetId !== touchDragIdRef.current) {
        if (touchOverIdRef.current !== targetId) {
          touchOverIdRef.current = targetId;
          setDragOverSlotId(targetId);
        }
      } else {
        touchOverIdRef.current = null;
        setDragOverSlotId(null);
      }
    };

    const onTouchEnd = () => {
      if (!touchDragIdRef.current) return;
      const src = touchDragIdRef.current;
      const dst = touchOverIdRef.current;
      touchDragIdRef.current = null;
      touchOverIdRef.current = null;
      setDraggedSlotId(null);
      setDragOverSlotId(null);
      if (dst && dst !== src) {
        swapSlotsRef.current(src, dst);
      }
    };

    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('touchcancel', onTouchEnd);
    return () => {
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [canDrag]);

  const team1 = slots.filter((s) => s.team_group === 1).sort((a, b) => a.slot_order - b.slot_order);
  const team2 = slots.filter((s) => s.team_group === 2).sort((a, b) => a.slot_order - b.slot_order);
  const team3 = slots.filter((s) => s.team_group === 3).sort((a, b) => a.slot_order - b.slot_order);
  const hasFilledReserve = team3.some((s) => s.member_name.trim() || s.class_id);
  const showReservePanel = isScreenshotMode ? hasFilledReserve : team3.length > 0;

  const team1Filled = team1.filter((s) => s.member_name.trim()).length;
  const team2Filled = team2.filter((s) => s.member_name.trim()).length;
  const mainFull = team1.length > 0 && team2.length > 0 && team1Filled === team1.length && team2Filled === team2.length;

  // One-shot particle burst when roster transitions to 12/12
  const prevMainFullRef = useRef(mainFull);
  const [celebrateKey, setCelebrateKey] = useState(0);
  useEffect(() => {
    if (mainFull && !prevMainFullRef.current) {
      setCelebrateKey((k) => k + 1);
    }
    prevMainFullRef.current = mainFull;
  }, [mainFull]);

  const slotFontSize = 1.125 + (settings?.slotFontSize ?? 0); // base = text-lg = 1.125rem

  // Nếu raid cũ đã có bảng Lốp nhưng ít hơn 6 slot, tự động bổ sung đủ 6 slot (01–06)
  const toppedUpRaidRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isAdmin || loading || team3.length === 0 || team3.length >= 6) return;
    if (toppedUpRaidRef.current === raid.id) return;
    toppedUpRaidRef.current = raid.id;
    addReserveTeam(6);
  }, [isAdmin, loading, team3.length, raid.id, addReserveTeam]);

  const handleAddReserve = async () => {
    setReserveError(null);
    setAddingReserve(true);
    const { error } = await addReserveTeam(6);
    setAddingReserve(false);
    if (error) {
      setReserveError('Chưa thể thêm đội dự bị. Vui lòng chạy lại file supabase_schema.sql trên Supabase.');
    }
  };

  // Report reserve panel state up to RaidNavBar
  useEffect(() => {
    onReserveStateChange?.(team3.length > 0, addingReserve);
  }, [team3.length, addingReserve, onReserveStateChange]);

  // Trigger adding reserve team when user clicks "+ Thêm Lốp" in RaidNavBar
  const lastReserveSignalRef = useRef(addReserveSignal);
  useEffect(() => {
    if (addReserveSignal > lastReserveSignalRef.current) {
      lastReserveSignalRef.current = addReserveSignal;
      if (isAdmin && team3.length === 0 && !addingReserve) {
        handleAddReserve();
      }
    }
  }, [addReserveSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={containerRef} className="relative flex flex-col gap-3">
      {/* One-shot celebration burst when 12/12 */}
      <AnimatePresence>
        {celebrateKey > 0 && mainFull && (
          <motion.div
            key={celebrateKey}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1.4, delay: 0.2 }}
            className="pointer-events-none absolute left-1/2 top-4 z-50 -translate-x-1/2"
            aria-hidden="true"
          >
            {CELEBRATION_PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                animate={{ x: p.x, y: p.y, scale: 1.15, opacity: 0 }}
                transition={{ duration: 0.95, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
                className="absolute leading-none select-none"
                style={{ fontSize: p.size }}
              >
                {THEME_MAP[theme].celebrationEmoji[p.id % 2]}
              </motion.span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center py-16"
          >
            <span className="h-6 w-6 rounded-full border-2 border-indigo-400/30 border-t-indigo-400 animate-spin" />
          </motion.div>
        ) : (
          <motion.div
            key={raid.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-2.5 md:gap-3"
          >
            {/* Thanh trên các bảng: badge 12/12 hoặc thông báo lỗi nếu có */}
            {(mainFull || reserveError) && (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <AnimatePresence>
                  {mainFull && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.22)]"
                    >
                      <span>✨</span>
                      <span>Đủ đội hình {team1Filled + team2Filled}/{team1.length + team2.length}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                {reserveError && (
                  <p className="text-[11px] text-rose-300/90 text-right ml-auto">{reserveError}</p>
                )}
              </div>
            )}

            {/* Hàng ngang: 2 bảng khi không có dự bị, 3 bảng (Đội 1 | Đội 2 | Lốp) khi có dự bị */}
            <div className={`grid items-stretch ${
              showReservePanel
                ? isScreenshotMode
                  ? 'grid-cols-3 gap-1'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4'
                : isScreenshotMode
                  ? 'grid-cols-2 gap-1'
                  : 'grid-cols-1 md:grid-cols-2 gap-3 md:gap-4'
            }`}>
              <TeamPanel teamNumber={1} slots={team1} raid={raid} profile={profile} isAdmin={isAdmin} isScreenshotMode={isScreenshotMode} slotFontSize={slotFontSize} theme={theme}
                draggedSlotId={draggedSlotId} dragOverSlotId={dragOverSlotId} canDrag={canDrag}
                onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd} onDrop={handleDrop} onTouchStart={handleTouchStart}
                onRegister={registerSlot} onUnregister={unregisterSlot} onAdminUpdate={adminUpdateSlot} onAdminClear={adminClearSlot} />
              <TeamPanel teamNumber={2} slots={team2} raid={raid} profile={profile} isAdmin={isAdmin} isScreenshotMode={isScreenshotMode} slotFontSize={slotFontSize} theme={theme}
                draggedSlotId={draggedSlotId} dragOverSlotId={dragOverSlotId} canDrag={canDrag}
                onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd} onDrop={handleDrop} onTouchStart={handleTouchStart}
                onRegister={registerSlot} onUnregister={unregisterSlot} onAdminUpdate={adminUpdateSlot} onAdminClear={adminClearSlot} />
              <AnimatePresence>
                {showReservePanel && (
                  <motion.div
                    key="reserve-panel"
                    initial={{ opacity: 0, x: 14, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 14, scale: 0.985 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col"
                  >
                    <TeamPanel
                      teamNumber={3}
                      slots={team3}
                      raid={raid}
                      profile={profile}
                      isAdmin={isAdmin}
                      isScreenshotMode={isScreenshotMode}
                      slotFontSize={slotFontSize}
                      theme={theme}
                      draggedSlotId={draggedSlotId}
                      dragOverSlotId={dragOverSlotId}
                      canDrag={canDrag}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDragEnd={handleDragEnd}
                      onDrop={handleDrop}
                      onTouchStart={handleTouchStart}
                      onRegister={registerSlot}
                      onUnregister={unregisterSlot}
                      onAdminUpdate={adminUpdateSlot}
                      onAdminClear={adminClearSlot}
                      onRemoveReserveTeam={isAdmin && !isScreenshotMode ? deleteReserveTeam : undefined}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ── Team Panel ────────────────────────────────────────────────────────────────

interface TeamPanelProps {
  teamNumber: TeamNumber;
  slots: RaidSlot[];
  raid: Raid;
  profile: ReturnType<typeof useAuth>['profile'];
  isAdmin: boolean;
  isScreenshotMode?: boolean;
  slotFontSize?: number;
  theme?: SiteTheme;
  onRegister: (slotId: string, name: string, classId: string, userId: string) => Promise<any>;
  onUnregister: (slotId: string, userId: string) => Promise<any>;
  onAdminUpdate: (slotId: string, updates: Partial<Pick<RaidSlot, 'member_name' | 'class_id' | 'registered_by'>>) => Promise<any>;
  onAdminClear: (slotId: string) => Promise<any>;
  onRemoveReserveTeam?: () => Promise<any>;
  draggedSlotId: string | null;
  dragOverSlotId: string | null;
  canDrag: boolean;
  onDragStart: (e: React.DragEvent, slotId: string) => void;
  onDragOver: (e: React.DragEvent, slotId: string) => void;
  onDragEnd: () => void;
  onDrop: (e: React.DragEvent, targetSlotId: string) => void;
  onTouchStart: (slotId: string) => void;
}

const AnimatedCount: React.FC<{ value: number }> = ({ value }) => (
  <span className="relative inline-flex h-3.5 min-w-[0.55rem] items-center justify-center overflow-hidden tabular-nums">
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={value}
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -10, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
        className="inline-block"
      >
        {value}
      </motion.span>
    </AnimatePresence>
  </span>
);

const TeamPanel: React.FC<TeamPanelProps> = ({
  teamNumber, slots, raid, profile, isAdmin, isScreenshotMode = false, slotFontSize, theme = 'default',
  draggedSlotId, dragOverSlotId, canDrag, onDragStart, onDragOver, onDragEnd, onDrop, onTouchStart,
  onRegister, onUnregister, onAdminUpdate, onAdminClear, onRemoveReserveTeam,
}) => {
  const styles = TEAM_STYLES[teamNumber];
  const isReserve = teamNumber === 3;
  const filled = slots.filter((s) => s.member_name.trim()).length;
  const total = slots.length;
  const isFull = total > 0 && filled === total;

  // Track pointer for subtle radial spotlight via CSS vars (zero React re-renders)
  const cardRef = useRef<HTMLDivElement>(null);

  // Trigger one-shot light sweep when team transitions to full
  const prevFullRef = useRef(isFull);
  const [sweepKey, setSweepKey] = useState(0);
  useEffect(() => {
    if (isFull && !prevFullRef.current) {
      setSweepKey((k) => k + 1);
    }
    prevFullRef.current = isFull;
  }, [isFull]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isScreenshotMode || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--spot-x', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    cardRef.current.style.setProperty('--spot-y', `${((e.clientY - rect.top) / rect.height) * 100}%`);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay: (teamNumber - 1) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={`card-soft h-full overflow-hidden rounded-2xl ${styles.cardClass} ${isFull ? styles.cardFullClass : ''}`}
    >
      {/* Pointer-following subtle spotlight */}
      {!isScreenshotMode && (
        <div
          className="team-spotlight"
          style={{
            background: `radial-gradient(380px circle at var(--spot-x, 50%) var(--spot-y, 0%), ${styles.spotlight}, transparent 70%)`,
          }}
        />
      )}

      {/* Seasonal top trim */}
      {theme === 'noel' && <div className="noel-snow-cap" aria-hidden="true" />}
      {theme !== 'default' && theme !== 'noel' && <div className="tet-gold-cap" aria-hidden="true" />}

      {/* One-shot full-team light sweep */}
      {sweepKey > 0 && <div key={sweepKey} className="sweep-once pointer-events-none absolute inset-0 z-10" />}

      {/* Header */}
      <div className={`relative z-[1] flex items-center justify-between px-4 py-3 md:px-5 md:py-3.5 ${styles.header}`}>
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <div className={`h-2.5 w-2.5 rounded-full ${styles.dot} ${styles.dotGlow}`} />
            {isFull && (
              <div className={`absolute h-2.5 w-2.5 rounded-full ${styles.dot} animate-ping-subtle opacity-70`} />
            )}
          </div>
          <span className={`text-sm font-bold tracking-wide ${styles.accent}`}>{styles.label}</span>
          {isReserve && (
            <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-300/80">
              Dự bị
            </span>
          )}
          {theme !== 'default' && (
            theme === 'noel' && teamNumber === 2 ? (
              <Snowflake size={12} className="text-sky-200/75 animate-spin-slow" aria-hidden="true" />
            ) : (
              <span className="text-xs select-none leading-none" aria-hidden="true">
                {THEME_MAP[theme].teamIcons[teamNumber - 1]}
              </span>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Segmented 6-tick progress bar */}
          <div className="hidden sm:flex items-center gap-1">
            {Array.from({ length: Math.max(total, 6) }).map((_, i) => {
              const active = i < filled;
              return (
                <motion.span
                  key={i}
                  initial={false}
                  animate={{
                    scaleY: active ? 1 : 0.85,
                    opacity: active ? 1 : 0.25,
                  }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24, delay: active ? i * 0.03 : 0 }}
                  className={`h-1.5 w-3 rounded-full transition-colors duration-300 ${
                    active ? styles.tickFilled : 'bg-white/25'
                  }`}
                />
              );
            })}
          </div>

          <motion.div
            animate={isFull ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={{ duration: 0.35 }}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition-all duration-300 ${
              isFull ? styles.badgeFull : styles.badge
            }`}
          >
            {isFull ? <Check size={10} strokeWidth={3} /> : <Users size={9} />}
            <span className="inline-flex items-center">
              {isFull && <span className="mr-1 tracking-wide">ĐỦ</span>}
              <AnimatedCount value={filled} />
              <span>/{total}</span>
            </span>
          </motion.div>

          {onRemoveReserveTeam && (
            <button
              type="button"
              onClick={onRemoveReserveTeam}
              title="Xóa bảng Lốp"
              className="flex h-5 w-5 items-center justify-center rounded-full text-amber-300/60 transition-all hover:bg-rose-500/20 hover:text-rose-300"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Subtle glowing divider below header */}
      <div className={`relative z-[1] h-px w-full ${styles.divider}`} />

      {/* Slots */}
      <div className={`relative z-[2] flex flex-col ${isScreenshotMode ? 'gap-1 p-2' : 'gap-2 p-3 md:p-4'}`}>
        {slots.map((slot, index) => (
          <SlotRow
            key={slot.id}
            slot={slot}
            index={index}
            teamNumber={teamNumber}
            raid={raid}
            profile={profile}
            isAdmin={isAdmin}
            isScreenshotMode={isScreenshotMode}
            slotFontSize={slotFontSize}
            onRegister={onRegister}
            onUnregister={onUnregister}
            onAdminUpdate={onAdminUpdate}
            onAdminClear={onAdminClear}
            isReserve={isReserve}
            draggedSlotId={draggedSlotId}
            dragOverSlotId={dragOverSlotId}
            canDrag={canDrag}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
            onDrop={onDrop}
            onTouchStart={onTouchStart}
          />
        ))}
      </div>
    </motion.div>
  );
};

// ── Slot Row ──────────────────────────────────────────────────────────────────

interface SlotRowProps {
  slot: RaidSlot;
  index: number;
  teamNumber: 1 | 2 | 3;
  raid: Raid;
  profile: ReturnType<typeof useAuth>['profile'];
  isAdmin: boolean;
  isScreenshotMode?: boolean;
  slotFontSize?: number;
  isReserve?: boolean;
  onRegister: (slotId: string, name: string, classId: string, userId: string) => Promise<any>;
  onUnregister: (slotId: string, userId: string) => Promise<any>;
  onAdminUpdate: (slotId: string, updates: Partial<Pick<RaidSlot, 'member_name' | 'class_id' | 'registered_by'>>) => Promise<any>;
  onAdminClear: (slotId: string) => Promise<any>;
  draggedSlotId: string | null;
  dragOverSlotId: string | null;
  canDrag: boolean;
  onDragStart: (e: React.DragEvent, slotId: string) => void;
  onDragOver: (e: React.DragEvent, slotId: string) => void;
  onDragEnd: () => void;
  onDrop: (e: React.DragEvent, targetSlotId: string) => void;
  onTouchStart: (slotId: string) => void;
}

const SlotRow: React.FC<SlotRowProps> = ({
  slot, index, teamNumber, raid, profile, isAdmin, isScreenshotMode = false, slotFontSize = 1.125, isReserve = false,
  draggedSlotId, dragOverSlotId, canDrag, onDragStart, onDragOver, onDragEnd, onDrop, onTouchStart,
  onRegister, onUnregister, onAdminUpdate, onAdminClear,
}) => {
  const styles = TEAM_STYLES[teamNumber];
  const classData = getClassById(slot.class_id);
  const hex = classData?.hex ?? '#818cf8';
  const isEmpty = !slot.class_id && !slot.member_name.trim();
  const isFilled = !!slot.member_name.trim();
  const isMySlot = profile && slot.registered_by === profile.id;
  const isOpen = raid.status === 'open';

  // Quyền thao tác
  const canRegister = isOpen && isEmpty && !!profile && !isAdmin;

  // Local state cho name đang nhập (chưa save)
  const [localName, setLocalName] = useState(slot.member_name);
  const [saving, setSaving] = useState(false);

  // Detect empty → filled transition for snap-in + light sweep animation
  const prevEmptyRef = useRef(isEmpty);
  const [fillFlashKey, setFillFlashKey] = useState(0);
  useEffect(() => {
    if (prevEmptyRef.current && !isEmpty) {
      setFillFlashKey((k) => k + 1);
    }
    prevEmptyRef.current = isEmpty;
  }, [isEmpty]);

  // Sync khi realtime cập nhật từ ngoài
  useEffect(() => {
    setLocalName(slot.member_name);
  }, [slot.member_name]);

  // Save name khi blur hoặc Enter
  const handleNameSave = async () => {
    if (localName === slot.member_name) return;
    setSaving(true);
    if (isAdmin) {
      await onAdminUpdate(slot.id, {
        member_name: localName,
        class_id: slot.class_id,
        registered_by: localName.trim() ? (slot.registered_by ?? null) : null,
      });
    } else if (isMySlot) {
      await onAdminUpdate(slot.id, { member_name: localName });
    }
    setSaving(false);
  };

  // Admin hoặc member tự đăng ký: chọn phái
  const handleClassChange = async (classId: string) => {
    setSaving(true);
    if (isAdmin) {
      await onAdminUpdate(slot.id, { class_id: classId });
    } else if (canRegister) {
      await onRegister(slot.id, profile!.display_name, classId, profile!.id);
      setLocalName(profile!.display_name);
    } else if (isMySlot) {
      await onAdminUpdate(slot.id, { class_id: classId });
    }
    setSaving(false);
  };

  // Quick fill: điền tên + phái cùng lúc
  const handleQuickFill = async (name: string, classId: string) => {
    setSaving(true);
    if (isAdmin) {
      await onAdminUpdate(slot.id, {
        member_name: name,
        class_id: classId,
        registered_by: slot.registered_by ?? null,
      });
      setLocalName(name);
    } else if (canRegister) {
      await onRegister(slot.id, name, classId, profile!.id);
      setLocalName(name);
    } else if (isMySlot) {
      await onAdminUpdate(slot.id, { member_name: name, class_id: classId });
      setLocalName(name);
    }
    setSaving(false);
  };

  // Xóa slot
  const handleClear = async () => {
    setSaving(true);
    setLocalName('');
    let result;
    if (isAdmin) {
      result = await onAdminClear(slot.id);
    } else if (isMySlot) {
      result = await onUnregister(slot.id, profile!.id);
    }
    if (result?.error) {
      console.error('Clear slot error:', result.error);
      setLocalName(slot.member_name); // rollback
    }
    setSaving(false);
  };

  // Khi focus vào input của slot trống → mở modal chọn phái trước
  const handleNameFocus = () => {
    if (isEmpty && (isAdmin || canRegister)) {
      document.getElementById(`online-slot-${slot.id}-trigger`)?.click();
    }
  };

  const isBeingDragged = draggedSlotId === slot.id;
  const isDragOver = dragOverSlotId === slot.id && draggedSlotId !== null && draggedSlotId !== slot.id;

  const slotStyle = isDragOver
    ? {
        background: 'rgb(99 102 241 / 0.22)',
        borderColor: '#818cf8',
        borderStyle: 'solid' as const,
        boxShadow: '0 0 0 2px rgb(129 140 248 / 0.55), 0 0 24px rgb(99 102 241 / 0.35)',
        transform: 'scale(1.02)',
      }
    : isBeingDragged
    ? {
        background: isEmpty ? 'rgba(255,255,255,0.02)' : `${hex}22`,
        borderColor: isEmpty ? 'rgba(255,255,255,0.25)' : `${hex}90`,
        borderStyle: 'dashed' as const,
        opacity: 0.45,
        transform: 'scale(0.985)',
      }
    : isEmpty
    ? {
        backgroundColor: 'rgba(255,255,255,0.024)',
        borderColor: 'rgba(255,255,255,0.085)',
        borderStyle: 'dashed' as const,
        boxShadow: 'none',
      }
    : {
        background: `linear-gradient(110deg, ${hex}36 0%, ${hex}1a 55%, ${hex}0c 100%)`,
        borderColor: isMySlot && !isScreenshotMode ? `${hex}99` : `${hex}55`,
        boxShadow: isMySlot && !isScreenshotMode
          ? `inset 0 0 26px ${hex}1f, 0 0 0 1px ${hex}45, 0 4px 18px ${hex}18`
          : `inset 0 0 24px ${hex}14, 0 0 0 1px ${hex}24`,
      };

  // Có được phép tương tác với slot này không
  const interactive = !isScreenshotMode && (isAdmin || canRegister || isMySlot);
  const slotNum = String(index + 1).padStart(2, '0');
  const staggerDelay = (teamNumber - 1) * 0.06 + index * 0.035;

  return (
    <motion.div
      data-slot-id={slot.id}
      draggable={canDrag && !isEmpty}
      onDragStart={(e) => onDragStart(e as unknown as React.DragEvent, slot.id)}
      onDragOver={(e) => onDragOver(e as unknown as React.DragEvent, slot.id)}
      onDragEnd={onDragEnd}
      onDrop={(e) => onDrop(e as unknown as React.DragEvent, slot.id)}
      onTouchStart={() => { if (canDrag && !isEmpty) onTouchStart(slot.id); }}
      title={canDrag && !isEmpty ? 'Kéo thả để đổi vị trí' : undefined}
      initial={{ opacity: 0, x: -10, filter: 'blur(3px)' }}
      animate={
        fillFlashKey > 0
          ? { opacity: 1, x: 0, filter: 'blur(0px)', scale: [0.975, 1.015, 1] }
          : { opacity: 1, x: 0, filter: 'blur(0px)', scale: 1 }
      }
      whileHover={!isScreenshotMode && interactive && !isBeingDragged && !isDragOver ? { x: 2 } : undefined}
      transition={
        fillFlashKey > 0
          ? { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
          : { duration: 0.32, delay: staggerDelay, ease: [0.22, 1, 0.36, 1] }
      }
      className={`group relative flex items-center gap-2 rounded-xl border hover:z-30 ${
        canDrag && !isEmpty ? 'cursor-grab active:cursor-grabbing' : ''
      } ${
        isEmpty && interactive && !isScreenshotMode && !isDragOver ? `slot-empty ${styles.emptyHoverClass}` : 'transition-all duration-150'
      } ${isScreenshotMode ? 'p-1.5' : 'p-2 md:p-2.5'}`}
      style={slotStyle}
    >
      {/* Left vertical accent bar when filled */}
      {!isEmpty && (
        <motion.div
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full"
          style={{ backgroundColor: hex, boxShadow: `0 0 10px ${hex}aa` }}
        />
      )}

      {/* One-shot sweep beam clipped separately so tooltips are never cut off */}
      {fillFlashKey > 0 && !isEmpty && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl z-10">
          <div key={fillFlashKey} className="sweep-once h-full w-full" />
        </div>
      )}

      {/* Class icon / selector */}
      <div className="relative z-[1] w-11 md:w-12 shrink-0 pl-0.5">
        <ClassSelector
          id={`online-slot-${slot.id}`}
          selectedClassId={slot.class_id}
          onSelectClass={handleClassChange}
          disabled={isScreenshotMode || (!isAdmin && !canRegister && !isMySlot)}
          empty={isEmpty}
          onQuickFill={interactive ? handleQuickFill : undefined}
        />
      </div>

      {/* Name input / display */}
      <div className="relative z-[1] min-w-0 flex-1 flex items-center gap-2">
        {isScreenshotMode ? (
          <div
            className="select-none px-1 truncate"
            style={{ color: isFilled ? `${hex}ee` : `${hex}55`, fontFamily: "'Nunito', sans-serif", fontWeight: 900, fontSize: `${slotFontSize}rem` }}
          >
            {slot.member_name || '—'}
          </div>
        ) : (isAdmin || isMySlot) ? (
          <input
            type="text"
            value={localName}
            onChange={(e) => setLocalName(e.target.value)}
            onFocus={handleNameFocus}
            onBlur={handleNameSave}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
            placeholder={isEmpty ? 'Chọn phái để vào đội...' : 'Tên người chơi...'}
            className="slot-name-input w-full bg-transparent px-1 py-0 outline-none leading-none transition-colors"
            style={{
              color: localName ? `${hex}f2` : 'rgba(255,255,255,0.28)',
              caretColor: hex,
              fontFamily: "'Nunito', sans-serif",
              fontWeight: localName ? 900 : 700,
              fontStyle: localName ? 'normal' : 'italic',
              fontSize: `${slotFontSize}rem`,
            }}
          />
        ) : (
          <div
            className={`px-1 leading-none truncate transition-colors ${isEmpty && canRegister ? 'group-hover:text-white/55' : ''}`}
            style={isEmpty
              ? { color: 'rgba(255,255,255,0.22)', fontFamily: "'Nunito', sans-serif", fontWeight: 700, fontStyle: 'italic', fontSize: `${slotFontSize}rem` }
              : { color: `${hex}f2`, fontFamily: "'Nunito', sans-serif", fontWeight: 900, fontSize: `${slotFontSize}rem` }
            }
          >
            {slot.member_name || (canRegister ? 'Chọn phái để vào đội...' : 'Trống')}
          </div>
        )}
      </div>

      {/* Right side: "Bạn" badge / slot number / clear button */}
      <div className="relative z-[1] flex items-center gap-1.5 shrink-0 pr-0.5">
        {!isScreenshotMode && isMySlot && !isEmpty && (
          <span
            className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider border"
            style={{ color: hex, borderColor: `${hex}55`, backgroundColor: `${hex}1a` }}
          >
            Bạn
          </span>
        )}

        {!isScreenshotMode && isEmpty && (
          <span className={`font-mono text-[10px] font-semibold tracking-wider text-white/15 transition-colors duration-200 select-none ${styles.slotNumHover}`}>
            {slotNum}
          </span>
        )}

        <AnimatePresence>
          {!isScreenshotMode && (isFilled || !!slot.class_id) && (isAdmin || isMySlot) && (
            <motion.button
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.15 }}
              type="button"
              onClick={handleClear}
              disabled={saving}
              className="tooltip flex h-6 w-6 items-center justify-center rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-30"
              data-tip="Xóa slot"
            >
              {saving ? <span className="h-3 w-3 rounded-full border border-indigo-400/30 border-t-indigo-400 animate-spin" /> : <X size={12} />}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
