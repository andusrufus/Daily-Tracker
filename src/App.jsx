import { useState, useMemo, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Check, X } from "lucide-react";
import crystalBg from "./crystal-bg.jpg";


const TASKS = [
  "Wasser auffüllen",
  "Vitalstoffe bereitstellen",
  "Atemübungen",
  "Workout",
  "3 Liter trinken",
  "10000 Schritte machen",
  "Italienisch lernen",
  "Reading",
  "Zahlungen machen",
  "Belege hochladen",
];

const MONTH_NAMES = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

function pad(n) {
  return n.toString().padStart(2, "0");
}

function dateKey(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

// Interpolate between pastel red (0%) and pastel cold green (100%)
function colorForPercent(pct) {
  const from = { r: 247, g: 201, b: 195 }; // pastel red
  const to = { r: 191, g: 227, b: 212 }; // pastel cold green
  const r = Math.round(from.r + (to.r - from.r) * pct);
  const g = Math.round(from.g + (to.g - from.g) * pct);
  const b = Math.round(from.b + (to.b - from.b) * pct);
  return `rgb(${r}, ${g}, ${b})`;
}

export default function DailyTracker() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(
    dateKey(today.getFullYear(), today.getMonth(), today.getDate())
  );
  // data[dateKey] = { taskIndex: true/false }
  const [data, setData] = useState(() => {
    try {
      const stored = localStorage.getItem("daily-tracker-data");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });
  const detailRef = useRef(null);
  const [highlight, setHighlight] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("daily-tracker-data", JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }, [data]);


  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const getDayData = (key) => data[key] || {};

  const getDayPercent = (key) => {
    const day = getDayData(key);
    const done = TASKS.reduce((acc, _, i) => acc + (day[i] ? 1 : 0), 0);
    return done / TASKS.length;
  };

  const toggleTask = (key, idx) => {
    setData((prev) => {
      const day = { ...(prev[key] || {}) };
      day[idx] = !day[idx];
      return { ...prev, [key]: day };
    });
  };

  const selectDay = (key) => {
    setSelectedDate(key);
    setHighlight(true);
    if (detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    setTimeout(() => setHighlight(false), 700);
  };

  // Build calendar grid for the viewed month
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startWeekday = (firstOfMonth.getDay() + 6) % 7; // Mo=0..Su=6

    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  // Week percent for the week containing the selected date
  const weekPercent = useMemo(() => {
    const [y, m, d] = selectedDate.split("-").map(Number);
    const sel = new Date(y, m - 1, d);
    const weekday = (sel.getDay() + 6) % 7; // Mo=0
    const monday = new Date(sel);
    monday.setDate(sel.getDate() - weekday);

    let total = 0;
    let sum = 0;
    for (let i = 0; i < 7; i++) {
      const dt = new Date(monday);
      dt.setDate(monday.getDate() + i);
      const key = dateKey(dt.getFullYear(), dt.getMonth(), dt.getDate());
      if (data[key]) {
        sum += getDayPercent(key);
        total += 1;
      } else if (dt <= today) {
        total += 1;
      }
    }
    return total > 0 ? sum / total : 0;
  }, [selectedDate, data]);

  // Month percent: average over days up to today in the viewed month
  const monthPercent = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    let total = 0;
    let sum = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(viewYear, viewMonth, d);
      if (dt > today) continue;
      const key = dateKey(viewYear, viewMonth, d);
      sum += getDayPercent(key);
      total += 1;
    }
    return total > 0 ? sum / total : 0;
  }, [viewYear, viewMonth, data]);

  const dayPercent = getDayPercent(selectedDate);
  const dayData = getDayData(selectedDate);

  const goPrevMonth = () => {
    setViewMonth((m) => {
      if (m === 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  };

  const goNextMonth = () => {
    setViewMonth((m) => {
      if (m === 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  };

  const [selY, selM, selD] = selectedDate.split("-").map(Number);
  const selDateObj = new Date(selY, selM - 1, selD);
  const selWeekdayName = [
    "Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag",
  ][selDateObj.getDay()];

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 font-sans bg-cover bg-center"
      style={{ backgroundImage: `url("${crystalBg}")` }}
    >
      <div className="w-full max-w-sm bg-white/25 backdrop-blur-sm rounded-[2rem] shadow-xl p-5 relative overflow-hidden border border-white/40">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#9B6B63]/70 font-medium">Tracker</p>
            <h1 className="text-5xl font-thin text-[#5C3A36] -mt-1 tracking-tight">Daily</h1>
          </div>
          <RingPercent percent={dayPercent} size={56} label="Heute" />
        </div>

        {/* Selected day task list */}
        <div
          ref={detailRef}
          className={`rounded-2xl p-4 mb-5 border transition-all duration-300 ${
            highlight
              ? "border-[#5C3A36]/40 bg-white/60 ring-2 ring-[#E3C7C2]"
              : "border-white/40 bg-white/35"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-[#9B6B63]/70 font-medium">{selWeekdayName}</p>
              <h3 className="text-lg font-bold text-[#5C3A36]">
                {selD}. {MONTH_NAMES[selM - 1]} {selY}
              </h3>
            </div>
            <div
              className="px-3 py-1.5 rounded-full text-sm font-bold text-[#5C3A36]"
              style={{ backgroundColor: colorForPercent(dayPercent) }}
            >
              {Math.round(dayPercent * 100)}%
            </div>
          </div>

          <ul className="space-y-2">
            {TASKS.map((task, idx) => {
              const done = !!dayData[idx];
              return (
                <li key={idx}>
                  <button
                    onClick={() => toggleTask(selectedDate, idx)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/30 hover:bg-white/55 transition-colors text-left"
                  >
                    <span
                      className={`flex items-center justify-center w-6 h-6 rounded-full border-2 flex-shrink-0 transition-colors ${
                        done ? "bg-[#BFE3D4] border-[#9DCBB8]" : "bg-white border-[#E3C7C2]"
                      }`}
                    >
                      {done ? (
                        <Check size={14} className="text-[#3F6E5B]" strokeWidth={3} />
                      ) : (
                        <X size={12} className="text-[#E3C7C2]" strokeWidth={3} />
                      )}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        done ? "text-[#5C3A36] line-through opacity-60" : "text-[#5C3A36]"
                      }`}
                    >
                      {task}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Week / Month stats */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <StatCard label="Diese Woche" percent={weekPercent} />
          <StatCard label="Dieser Monat" percent={monthPercent} />
        </div>

        {/* Month calendar */}
        <div className="bg-white/25 backdrop-blur-sm rounded-2xl p-4 border border-white/40">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={goPrevMonth}
              className="p-1.5 rounded-full hover:bg-white/60 transition-colors text-[#5C3A36]"
              aria-label="Vorheriger Monat"
            >
              <ChevronLeft size={18} />
            </button>
            <h2 className="text-sm font-semibold text-[#5C3A36] tracking-wide">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h2>
            <button
              onClick={goNextMonth}
              className="p-1.5 rounded-full hover:bg-white/60 transition-colors text-[#5C3A36]"
              aria-label="Nächster Monat"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-1.5">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="text-center text-[10px] font-medium text-[#9B6B63]/70">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((d, idx) => {
              if (d === null) return <div key={idx} />;
              const key = dateKey(viewYear, viewMonth, d);
              const pct = getDayPercent(key);
              const hasData = !!data[key];
              const isToday = key === todayKey;
              const isSelected = key === selectedDate;
              const bg = hasData ? colorForPercent(pct) : "#F0E4E1";

              return (
                <button
                  key={idx}
                  onClick={() => selectDay(key)}
                  className={`aspect-square rounded-lg flex items-center justify-center text-xs font-medium transition-all ${
                    isSelected ? "ring-2 ring-[#5C3A36] ring-offset-1 ring-offset-white/50" : ""
                  } ${isToday ? "font-bold" : ""}`}
                  style={{ backgroundColor: bg, color: "#5C3A36" }}
                >
                  {d}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-2 mt-3 text-[10px] text-[#9B6B63]/70">
            <span>0%</span>
            <div
              className="h-2 w-20 rounded-full"
              style={{
                background: `linear-gradient(to right, ${colorForPercent(0)}, ${colorForPercent(0.5)}, ${colorForPercent(1)})`,
              }}
            />
            <span>100%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, percent }) {
  return (
    <div className="bg-white/25 backdrop-blur-sm rounded-2xl p-3 border border-white/40 flex items-center justify-between">
      <span className="text-xs font-medium text-[#5C3A36]/80">{label}</span>
      <span
        className="text-sm font-bold px-2.5 py-1 rounded-full text-[#5C3A36]"
        style={{ backgroundColor: colorForPercent(percent) }}
      >
        {Math.round(percent * 100)}%
      </span>
    </div>
  );
}

function RingPercent({ percent, size, label }) {
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#F0E4E1" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colorForPercent(percent)}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#5C3A36]">
          {Math.round(percent * 100)}%
        </div>
      </div>
      <span className="text-[10px] text-[#9B6B63]/70 font-medium mt-1">{label}</span>
    </div>
  );
}
