import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { CalendarDays, Clock, ChevronLeft, ChevronRight, Check, X, Minus, Plus } from 'lucide-react';

export interface DateTimeMeta {
  dateStr: string; // 'YYYY-MM-DD'
  timeStr: string; // 'HH:mm'
}

interface DateTimePickerProps {
  value: string; // display string e.g. '21:00 - Thứ Bảy (26/12)'
  onChange: (display: string, meta: DateTimeMeta) => void;
  defaultDate?: string; // optional 'YYYY-MM-DD'
  defaultTime?: string; // optional 'HH:mm'
  isScreenshotMode?: boolean;
}

const DAYS_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const DAYS_FULL_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const MONTHS_VI = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12',
];
const QUICK_TIMES = ['19:00', '20:00', '20:30', '21:00', '21:30', '22:00'];
const QUICK_MINUTES = [0, 15, 30, 45];

function toDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplay(date: Date, hour: number, minute: number): string {
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  const dow = DAYS_FULL_VI[date.getDay()];
  const d = String(date.getDate()).padStart(2, '0');
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  return `${hh}:${mm} - ${dow} (${d}/${mo})`;
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function parseInitialState(value: string, defaultDate?: string, defaultTime?: string) {
  const now = new Date();
  let date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let hour = 21;
  let minute = 0;

  if (defaultDate && /^\d{4}-\d{2}-\d{2}$/.test(defaultDate)) {
    const [y, m, d] = defaultDate.split('-').map(Number);
    date = new Date(y, m - 1, d);
  } else {
    const dateMatch = value.match(/\((\d{2})\/(\d{2})\)/);
    if (dateMatch) {
      const dd = Number(dateMatch[1]);
      const mm = Number(dateMatch[2]);
      let y = now.getFullYear();
      if (mm < now.getMonth() + 1 - 6) y += 1;
      date = new Date(y, mm - 1, dd);
    }
  }

  const timeSource = defaultTime && /^\d{2}:\d{2}/.test(defaultTime) ? defaultTime : value;
  const timeMatch = timeSource.match(/(\d{1,2}):(\d{2})/);
  if (timeMatch) {
    hour = clamp(parseInt(timeMatch[1], 10), 0, 23);
    minute = clamp(parseInt(timeMatch[2], 10), 0, 59);
  }

  return { date, hour, minute };
}

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  value,
  onChange,
  defaultDate,
  defaultTime,
  isScreenshotMode,
}) => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date>(now);
  // Use string state so users can freely backspace and type any 2-digit hour/minute
  const [hourText, setHourText] = useState('21');
  const [minuteText, setMinuteText] = useState('00');

  const safeHour = clamp(parseInt(hourText, 10) || 0, 0, 23);
  const safeMinute = clamp(parseInt(minuteText, 10) || 0, 0, 59);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Open initialized with the raid's ACTUAL current date & time
  const handleOpen = () => {
    if (isScreenshotMode) return;
    const init = parseInitialState(value, defaultDate, defaultTime);
    setSelectedDate(init.date);
    setViewYear(init.date.getFullYear());
    setViewMonth(init.date.getMonth());
    setHourText(String(init.hour).padStart(2, '0'));
    setMinuteText(String(init.minute).padStart(2, '0'));
    setOpen(true);
  };

  const handleConfirm = () => {
    const h = clamp(parseInt(hourText, 10) || 0, 0, 23);
    const m = clamp(parseInt(minuteText, 10) || 0, 0, 59);
    const dateStr = toDateStr(selectedDate);
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    onChange(formatDisplay(selectedDate, h, m), { dateStr, timeStr });
    setOpen(false);
  };

  const handleHourInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits === '') { setHourText(''); return; }
    const n = parseInt(digits, 10);
    setHourText(n > 23 ? '23' : digits);
  };

  const handleMinuteInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    if (digits === '') { setMinuteText(''); return; }
    const n = parseInt(digits, 10);
    setMinuteText(n > 59 ? '59' : digits);
  };

  const stepHour = (delta: number) => {
    const next = (safeHour + delta + 24) % 24;
    setHourText(String(next).padStart(2, '0'));
  };

  const stepMinute = (delta: number) => {
    const next = (safeMinute + delta + 60) % 60;
    setMinuteText(String(next).padStart(2, '0'));
  };

  const applyQuickTime = (preset: string) => {
    const [h, m] = preset.split(':');
    setHourText(h);
    setMinuteText(m);
  };

  const jumpToToday = () => {
    const t = new Date();
    setSelectedDate(new Date(t.getFullYear(), t.getMonth(), t.getDate()));
    setViewYear(t.getFullYear());
    setViewMonth(t.getMonth());
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = getDaysInMonth(viewYear, viewMonth);

  const isToday = (d: number) => {
    const t = new Date();
    return d === t.getDate() && viewMonth === t.getMonth() && viewYear === t.getFullYear();
  };
  const isSelected = (d: number) =>
    d === selectedDate.getDate() && viewMonth === selectedDate.getMonth() && viewYear === selectedDate.getFullYear();

  const currentTimeStr = `${String(safeHour).padStart(2, '0')}:${String(safeMinute).padStart(2, '0')}`;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        className={`group flex items-center justify-center gap-2 transition select-none ${
          isScreenshotMode ? 'pointer-events-none cursor-default' : 'cursor-pointer hover:text-indigo-100'
        }`}
        title={isScreenshotMode ? undefined : 'Bấm để đổi ngày & giờ raid'}
      >
        <CalendarDays size={14} className="shrink-0 text-indigo-200" />
        <span>{value}</span>
        {!isScreenshotMode && (
          <Clock size={11} className="shrink-0 opacity-40 transition group-hover:opacity-90 group-hover:text-indigo-200" />
        )}
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-backdrop absolute inset-0"
                onClick={() => setOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                className="glass-modal relative z-[301] w-full max-w-sm rounded-2xl p-4"
                onClick={e => e.stopPropagation()}
              >
                {/* Header */}
                <div className="mb-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 border border-indigo-400/25">
                      <CalendarDays size={13} className="text-indigo-300" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-100">Đổi ngày &amp; giờ raid</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="glass rounded-lg p-1.5 text-slate-500 hover:text-slate-200 transition"
                    aria-label="Đóng"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Calendar */}
                <div className="mb-3.5">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <button type="button" onClick={prevMonth} className="glass rounded-lg p-1.5 text-slate-400 hover:text-slate-100 transition">
                      <ChevronLeft size={14} />
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-200">
                        {MONTHS_VI[viewMonth]} {viewYear}
                      </span>
                      <button
                        type="button"
                        onClick={jumpToToday}
                        className="rounded-md border border-indigo-400/25 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300 hover:bg-indigo-500/20 transition"
                      >
                        Hôm nay
                      </button>
                    </div>
                    <button type="button" onClick={nextMonth} className="glass rounded-lg p-1.5 text-slate-400 hover:text-slate-100 transition">
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  {/* Day headers */}
                  <div className="mb-1 grid grid-cols-7 gap-0.5">
                    {DAYS_VI.map(d => (
                      <div key={d} className="text-center text-[10px] font-semibold text-slate-600 py-1">{d}</div>
                    ))}
                  </div>

                  {/* Day cells */}
                  <div className="grid grid-cols-7 gap-0.5">
                    {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`e${i}`} />)}
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(new Date(viewYear, viewMonth, d))}
                        className={`relative flex h-8 w-full items-center justify-center rounded-lg text-xs font-medium transition-all ${
                          isSelected(d)
                            ? 'bg-indigo-500 text-white shadow-[0_0_14px_rgb(99_102_241/0.55)] font-bold'
                            : isToday(d)
                            ? 'glass border border-indigo-400/45 text-indigo-300'
                            : 'text-slate-300 hover:bg-white/[0.08]'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Divider */}
                <div className="divider-glow mb-3.5" />

                {/* Time picker */}
                <div className="mb-3.5">
                  <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Clock size={11} />
                      <span>Giờ raid (24h)</span>
                    </span>
                    <span className="text-[10px] normal-case font-normal text-slate-600">Gõ trực tiếp hoặc bấm +/−</span>
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    {/* Hour control */}
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider">Giờ</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => stepHour(-1)}
                          className="glass flex h-10 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition"
                          aria-label="Giảm giờ"
                        >
                          <Minus size={12} />
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={2}
                          value={hourText}
                          onChange={e => handleHourInput(e.target.value)}
                          onBlur={() => setHourText(String(safeHour).padStart(2, '0'))}
                          onFocus={e => e.target.select()}
                          onKeyDown={e => {
                            if (e.key === 'ArrowUp') { e.preventDefault(); stepHour(1); }
                            if (e.key === 'ArrowDown') { e.preventDefault(); stepHour(-1); }
                            if (e.key === 'Enter') handleConfirm();
                          }}
                          className="glass h-12 w-16 rounded-xl text-center text-2xl font-bold text-slate-100 tabular-nums outline-none bg-transparent focus:border-indigo-400/75 focus:shadow-[0_0_16px_rgb(99_102_241/0.35)] transition-all"
                          placeholder="00"
                        />
                        <button
                          type="button"
                          onClick={() => stepHour(1)}
                          className="glass flex h-10 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition"
                          aria-label="Tăng giờ"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>

                    <span className="text-2xl font-bold text-slate-500 mt-4">:</span>

                    {/* Minute control */}
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider">Phút</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => stepMinute(-5)}
                          className="glass flex h-10 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition"
                          aria-label="Giảm 5 phút"
                        >
                          <Minus size={12} />
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={2}
                          value={minuteText}
                          onChange={e => handleMinuteInput(e.target.value)}
                          onBlur={() => setMinuteText(String(safeMinute).padStart(2, '0'))}
                          onFocus={e => e.target.select()}
                          onKeyDown={e => {
                            if (e.key === 'ArrowUp') { e.preventDefault(); stepMinute(1); }
                            if (e.key === 'ArrowDown') { e.preventDefault(); stepMinute(-1); }
                            if (e.key === 'Enter') handleConfirm();
                          }}
                          className="glass h-12 w-16 rounded-xl text-center text-2xl font-bold text-slate-100 tabular-nums outline-none bg-transparent focus:border-indigo-400/75 focus:shadow-[0_0_16px_rgb(99_102_241/0.35)] transition-all"
                          placeholder="00"
                        />
                        <button
                          type="button"
                          onClick={() => stepMinute(5)}
                          className="glass flex h-10 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition"
                          aria-label="Tăng 5 phút"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick minutes */}
                  <div className="mt-2.5 flex items-center justify-center gap-1.5">
                    <span className="text-[10px] text-slate-600 mr-1">Phút nhanh:</span>
                    {QUICK_MINUTES.map(m => {
                      const active = safeMinute === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMinuteText(String(m).padStart(2, '0'))}
                          className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold tabular-nums transition ${
                            active
                              ? 'border-indigo-400/50 bg-indigo-500/20 text-indigo-200'
                              : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white hover:bg-white/[0.07]'
                          }`}
                        >
                          :{String(m).padStart(2, '0')}
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick raid times */}
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                    {QUICK_TIMES.map(preset => {
                      const active = currentTimeStr === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => applyQuickTime(preset)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition ${
                            active
                              ? 'border-indigo-400/50 bg-indigo-500/25 text-white shadow-[0_0_10px_rgba(99,102,241,0.3)]'
                              : 'border-white/[0.07] bg-white/[0.03] text-slate-400 hover:text-slate-100 hover:bg-white/[0.07]'
                          }`}
                        >
                          {preset}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preview + confirm */}
                <div className="flex items-center justify-between gap-2.5">
                  <div className="glass rounded-xl px-3 py-2 text-xs font-medium text-slate-200 flex-1 text-center tabular-nums">
                    {formatDisplay(selectedDate, safeHour, safeMinute)}
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="btn-primary flex items-center gap-1.5 px-4 py-2 text-xs shrink-0"
                  >
                    <Check size={13} />
                    <span>Lưu</span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};
