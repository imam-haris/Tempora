"use client";

import { useState, useCallback } from "react";
import { format, addMonths, subMonths, isSameDay } from "date-fns";
import { cn } from "@/lib/utils";
import { type DateRange, type Note } from "@/lib/calendar-utils";
import CalendarGrid from "@/components/CalendarGrid";
import HeroImage from "@/components/HeroImage";
import NotesPanel from "@/components/NotesPanel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  CalendarX2,
  X,
  Sun,
  Moon,
} from "lucide-react";
import dynamic from "next/dynamic";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
});

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function WallCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [notes, setNotes] = useState<Note[]>([]);
  const [hoveredDay, setHoveredDay] = useState<Date | null>(null);
  const [isDark, setIsDark] = useState(true);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState<"next" | "prev">("next");

  const navigateMonth = (dir: "next" | "prev") => {
    setCurrentMonth((m) => (dir === "next" ? addMonths(m, 1) : subMonths(m, 1)));
  };

  const handleDayClick = useCallback((day: Date) => {
    setRange((prev) => {
      // No start yet --- set start
      if (!prev.start) return { start: day, end: null };
      // Start exists, no end --- set end (but not same day --- clear)
      if (prev.start && !prev.end) {
        if (isSameDay(day, prev.start)) return { start: null, end: null };
        return { start: prev.start, end: day };
      }
      // Both set --- start fresh
      return { start: day, end: null };
    });
  }, []);

  const clearRange = () => setRange({ start: null, end: null });

  const addNote = useCallback((note: Omit<Note, "id" | "createdAt">) => {
    setNotes((prev) => [
      ...prev,
      { ...note, id: generateId(), createdAt: new Date().toISOString() },
    ]);
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const currentMonthNotes = notes.filter((n) => {
    if (!n.date) return true; // month notes always shown in count
    const d = new Date(n.date);
    return (
      d.getMonth() === currentMonth.getMonth() &&
      d.getFullYear() === currentMonth.getFullYear()
    );
  });

  const rangeLabel =
    range.start && range.end
      ? `${format(range.start < range.end ? range.start : range.end, "MMM d")} – ${format(range.end > range.start ? range.end : range.start, "MMM d")}`
      : range.start
        ? `From ${format(range.start, "MMM d")}`
        : null;

  return (
    <div
      className={cn(
        "min-h-screen transition-colors duration-500",
        isDark ? "dark bg-zinc-950" : "bg-zinc-100"
      )}
    >
      {/* Background decoration with Spline */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Fallback gradients */}
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-sky-500/5 blur-3xl transition-opacity duration-1000" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-violet-500/5 blur-3xl transition-opacity duration-1000" />

        {/* Interactive 3D Spline Layer - more animated variant */}
        <div className="absolute inset-0 opacity-50 mix-blend-screen pointer-events-auto animate-float-spline origin-center">
          <Spline scene="https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode" />
        </div>
      </div>

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-4 sm:px-8 py-4">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/30 group-hover:scale-105 transition-transform">
            <span className="text-white text-sm font-black">T</span>
          </div>
          <div>
            <h1 className="text-sm font-bold text-foreground leading-none tracking-wide">
              Tempora
            </h1>
            <p className="text-[10px] text-muted-foreground leading-none mt-0.5">
              Interactive Planner
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {notes.length > 0 && (
            <Badge
              variant="secondary"
              className="text-[10px] bg-amber-500/10 text-amber-400 border-amber-500/20"
            >
              {notes.length} note{notes.length !== 1 ? "s" : ""}
            </Badge>
          )}
          {/* <button
            onClick={() => setIsDark((d) => !d)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-all cursor-pointer"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button> */}
        </div>
      </header>

      {/* Main layout */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pb-6 lg:pb-12 mt-2">
        <div className="flex flex-col gap-6 lg:gap-8 items-center">
          {/* ---- CALENDAR CARD ---- */}
          <div
            key={currentMonth.toISOString()}
            className={cn(
              "w-full",
              "rounded-2xl overflow-hidden shadow-2xl shadow-black/40",
              "border border-white/10",
              isDark ? "bg-zinc-900" : "bg-white",
              "animate-in fade-in zoom-in-95 duration-300 ease-in-out fill-mode-both"
            )}
          >
            {/* Hero image section */}
            <div className="relative">
              <HeroImage currentMonth={currentMonth} />

              {/* Month nav overlay */}
              <div className="absolute top-6 left-0 right-0 px-4 flex justify-between items-center z-30">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigateMonth("prev")}
                  className="w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white border border-white/20 backdrop-blur-sm transition-all hover:scale-110"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigateMonth("next")}
                  className="w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white border border-white/20 backdrop-blur-sm transition-all hover:scale-110"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Calendar body */}
            <div className="p-4 sm:p-6">
              {/* Range status bar */}
              <div className="flex items-center justify-between mb-4 min-h-[28px]">
                {rangeLabel ? (
                  <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
                    <Badge className="bg-sky-500/10 text-sky-400 border-sky-400/40 text-xs font-semibold gap-1.5 cursor-default">
                      <CalendarX2 className="w-3 h-3" />
                      {rangeLabel}
                    </Badge>
                    <button
                      onClick={clearRange}
                      className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer p-1 rounded-full hover:bg-white/5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground/80 font-medium">
                    Select a start and end date to create a range
                  </p>
                )}
                {currentMonthNotes.length > 0 && (
                  <Badge
                    variant="outline"
                    className="text-[10px] border-amber-500/30 text-amber-400 bg-amber-500/5"
                  >
                    {currentMonthNotes.length} note
                    {currentMonthNotes.length !== 1 ? "s" : ""}
                  </Badge>
                )}
              </div>

              {/* Grid */}
              <CalendarGrid
                currentMonth={currentMonth}
                range={range}
                onDayClick={handleDayClick}
                notes={notes}
                hoveredDay={hoveredDay}
                onDayHover={setHoveredDay}
              />

              {/* Today shortcut */}
              <div className="mt-4 flex justify-center">
                <button
                  onClick={() => setCurrentMonth(new Date())}
                  className="text-[11px] text-muted-foreground/90 hover:text-sky-400 font-semibold transition-all cursor-pointer underline hover:scale-105 active:scale-95"
                >
                  Return to current month — {format(new Date(), "MMMM yyyy")}
                </button>
              </div>
            </div>
          </div>

          {/* ---- NOTES PANEL ---- */}
          <div
            className={cn(
              "w-full",
              "rounded-2xl border border-white/20 shadow-2xl shadow-sky-900/10 backdrop-blur-xl",
              isDark ? "bg-zinc-900/60" : "bg-white/80"
            )}
          >
            {/* Panel header */}
            <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
              <div className="w-1 h-5 rounded-full bg-sky-500 shadow-md shadow-sky-500/50" />
              <h2 className="text-sm font-bold text-foreground">Notes & Memos</h2>
              <span className="ml-auto text-[11px] text-muted-foreground">
                {format(currentMonth, "MMMM yyyy")}
              </span>
            </div>
            <div className="p-5 min-h-[400px] overflow-hidden flex flex-col">
              <NotesPanel
                notes={notes}
                range={range}
                currentMonth={currentMonth}
                onAddNote={addNote}
                onDeleteNote={deleteNote}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
