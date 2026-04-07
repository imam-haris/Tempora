"use client";

import { useState } from "react";
import { format, isSameDay } from "date-fns";
import { Note, DateRange } from "@/lib/calendar-utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  StickyNote,
  CalendarDays,
  Trash2,
  Plus,
  FileText,
} from "lucide-react";
import dynamic from "next/dynamic";

const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
});

interface NotesPanelProps {
  notes: Note[];
  range: DateRange;
  currentMonth: Date;
  onAddNote: (note: Omit<Note, "id" | "createdAt">) => void;
  onDeleteNote: (id: string) => void;
}

export default function NotesPanel({
  notes,
  range,
  currentMonth,
  onAddNote,
  onDeleteNote,
}: NotesPanelProps) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"month" | "range" | "day">("month");
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const monthNotes = notes.filter((n) => !n.date);
  const rangeNotes = notes.filter((n) => {
    if (!n.date || !range.start || !range.end) return false;
    const d = new Date(n.date);
    const s = range.start < range.end ? range.start : range.end;
    const e = range.end > range.start ? range.end : range.start;
    return d >= s && d <= e;
  });

  const handleAdd = () => {
    if (!text.trim()) return;
    const noteDate =
      mode === "day" && selectedDay
        ? format(selectedDay, "yyyy-MM-dd")
        : mode === "range" && range.start
          ? format(range.start, "yyyy-MM-dd")
          : undefined;
    onAddNote({ text: text.trim(), date: noteDate });
    setText("");
  };

  const hasRange = range.start && range.end;

  return (
    <div className="relative flex flex-col h-full gap-4 overflow-hidden">
      {/* 3D Spline Backdrop for Notes */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[200%] opacity-20 pointer-events-auto z-0 mix-blend-plus-lighter animate-pulse duration-1000">
        <Spline scene="https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode" />
      </div>

      {/* Content wrapper to ensure it stays above the 3D layer */}
      <div className="relative z-10 flex flex-col gap-4 h-full">
        {/* Mode selector */}
        <div className="flex flex-col gap-2">
        <p className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-violet-400 uppercase tracking-widest animate-pulse">
          Add Note To
        </p>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setMode("month")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
              mode === "month"
                ? "bg-sky-500 text-white shadow-md shadow-sky-500/30 cursor-pointer"
                : "bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground cursor-pointer"
            )}
          >
            <FileText className="w-3 h-3" />
            This Month
          </button>
          {hasRange && (
            <button
              onClick={() => setMode("range")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
                mode === "range"
                  ? "bg-sky-500 text-white shadow-md shadow-sky-500/30"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
              )}
            >
              <CalendarDays className="w-3 h-3" />
              Selected Range
            </button>
          )}
          {range.start && (
            <button
              onClick={() => {
                setMode("day");
                setSelectedDay(range.start);
              }}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
                mode === "day"
                  ? "bg-amber-500 text-white shadow-md shadow-amber-500/30"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
              )}
            >
              <StickyNote className="w-3 h-3" />
              {range.start ? format(range.start, "MMM d") : "A Day"}
            </button>
          )}
        </div>
      </div>

      {/* Input area */}
      <div className="flex flex-col gap-2">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleAdd();
          }}
          placeholder={
            mode === "month"
              ? `Jot a memo for ${format(currentMonth, "MMMM")}…`
              : mode === "range" && hasRange
                ? `Note for ${format(range.start!, "MMM d")} – ${format(range.end!, "MMM d")}…`
                : `Note for ${selectedDay ? format(selectedDay, "MMM d") : "selected day"}…`
          }
          className="min-h-[80px] resize-none bg-black/20 backdrop-blur-md border border-white/10 text-sm placeholder:text-muted-foreground/50 transition-all duration-300 focus-visible:bg-white/40 focus-visible:ring-2 focus-visible:ring-sky-500/50 focus-visible:border-sky-400/50 hover:border-white/30 text-white"
        />
        <Button
          onClick={handleAdd}
          disabled={!text.trim()}
          size="sm"
          className={cn(
            "w-full gap-2 font-bold transition-all duration-300 cursor-pointer shadow-lg hover:scale-[1.02] active:scale-95 group",
            mode === "day"
              ? "bg-gradient-to-r from-amber-500 to-orange-400 text-zinc-950 shadow-amber-500/30 border border-amber-400/50"
              : "bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white shadow-sky-500/30 border border-sky-400/30"
          )}
        >
          <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
          Add Note
          <span className="text-[10px] opacity-70">(Ctrl+Enter)</span>
        </Button>
      </div>

      {/* Divider */}
      <div className="h-px bg-white/10" />

      {/* Notes list */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0">
        {/* Month notes */}
        {monthNotes.length > 0 && (
          <NoteGroup
            title={`${format(currentMonth, "MMMM")} Memos`}
            color="sky"
            notes={monthNotes}
            onDelete={onDeleteNote}
          />
        )}

        {/* Range notes */}
        {rangeNotes.length > 0 && (
          <NoteGroup
            title="Range Notes"
            color="violet"
            notes={rangeNotes}
            onDelete={onDeleteNote}
          />
        )}

        {/* Day-specific notes (all days) */}
        {(() => {
          const dayNotes = notes.filter((n) => !!n.date && !rangeNotes.includes(n));
          if (!dayNotes.length) return null;
          // Group by date
          const grouped: Record<string, Note[]> = {};
          dayNotes.forEach((n) => {
            const key = n.date!;
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(n);
          });
          return Object.entries(grouped)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([dateStr, dayNoteList]) => (
              <NoteGroup
                key={dateStr}
                title={format(new Date(dateStr + "T12:00:00"), "EEEE, MMM d")}
                color="amber"
                notes={dayNoteList}
                onDelete={onDeleteNote}
              />
            ));
        })()}

        {notes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 gap-3 opacity-40">
            <StickyNote className="w-8 h-8" />
            <p className="text-sm text-center text-muted-foreground">
              No notes yet. Add your first memo above.
            </p>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}

function NoteGroup({
  title,
  color,
  notes,
  onDelete,
}: {
  title: string;
  color: "sky" | "amber" | "violet";
  notes: Note[];
  onDelete: (id: string) => void;
}) {
  const colorMap = {
    sky: "text-sky-400 border-sky-500/30",
    amber: "text-amber-400 border-amber-500/30",
    violet: "text-violet-400 border-violet-500/30",
  };
  const dotMap = {
    sky: "bg-sky-400",
    amber: "bg-amber-400",
    violet: "bg-violet-400",
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className={cn("w-2 h-2 rounded-full", dotMap[color])} />
        <p className={cn("text-xs font-semibold tracking-wide", colorMap[color])}>
          {title}
        </p>
        <Badge
          variant="secondary"
          className="text-[10px] px-1.5 py-0 h-4 bg-white/5 border-white/10"
        >
          {notes.length}
        </Badge>
      </div>
      <div className="space-y-1.5 pl-4">
        {notes.map((note) => (
          <div
            key={note.id}
            className="group flex items-start gap-3 p-3 rounded-xl bg-gradient-to-br from-white/5 to-transparent border border-white/10 shadow-lg backdrop-blur-md hover:-translate-y-1 hover:border-white/30 hover:shadow-cyan-500/10 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 zoom-in-95"
          >
            <p className="flex-1 text-xs md:text-sm text-foreground/90 font-medium leading-relaxed whitespace-pre-wrap break-words">
              {note.text}
            </p>
            <button
              onClick={() => onDelete(note.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-muted-foreground hover:text-destructive mt-0.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
