"use client";

import { cn } from "@/lib/utils";
import {
  getCalendarDays,
  isInRange,
  isRangeStart,
  isRangeEnd,
  isSameMonth,
  isSameDay,
  isToday,
  format,
  type DateRange,
} from "@/lib/calendar-utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Note } from "@/lib/calendar-utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface CalendarGridProps {
  currentMonth: Date;
  range: DateRange;
  onDayClick: (day: Date) => void;
  notes: Note[];
  onDayDoubleClick?: (day: Date) => void;
  hoveredDay?: Date | null;
  onDayHover?: (day: Date | null) => void;
}

export default function CalendarGrid({
  currentMonth,
  range,
  onDayClick,
  notes,
  onDayDoubleClick,
  hoveredDay,
  onDayHover,
}: CalendarGridProps) {
  const days = getCalendarDays(currentMonth);

  const getDayNotes = (day: Date) =>
    notes.filter((n) => n.date && isSameDay(new Date(n.date), day));

  const getPreviewRange = (): DateRange => {
    if (range.start && !range.end && hoveredDay) {
      return { start: range.start, end: hoveredDay };
    }
    return range;
  };

  const previewRange = getPreviewRange();

  return (
    <div className="select-none">
      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className={cn(
              "text-center text-[10px] sm:text-xs md:text-sm font-bold tracking-widest uppercase py-1.5",
              day === "Sat" || day === "Sun"
                ? "text-sky-400"
                : "text-muted-foreground/90"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-1">
        {days.map((day, i) => {
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isStart = isRangeStart(day, previewRange);
          const isEnd = isRangeEnd(day, previewRange);
          const inRange = isInRange(day, previewRange);
          const today = isToday(day);
          const dayNotes = getDayNotes(day);
          const isWeekend = [0, 6].includes(day.getDay());

          // Determine if this is the permanent (committed) start/end
          const isCommittedStart = isRangeStart(day, range);
          const isCommittedEnd = isRangeEnd(day, range);

          return (
            <Tooltip key={i}>
              <TooltipTrigger>
                <div
                  className={cn(
                    "relative h-10 sm:h-12 md:h-14 lg:h-16 flex items-center justify-center cursor-pointer transition-all duration-150 gap-y-1.5",
                    // Range background
                    inRange && !isStart && !isEnd && isCurrentMonth &&
                      "bg-sky-500/15",
                    isStart && isCurrentMonth &&
                      "bg-sky-500/15 rounded-l-full",
                    isEnd && isCurrentMonth &&
                      "bg-sky-500/15 rounded-r-full",
                    isStart && isEnd && isCurrentMonth && "rounded-full",
                    !isCurrentMonth && "opacity-60 grayscale-[0.5] decoration-muted-foreground/30",
                    isCurrentMonth && "hover:bg-sky-500/5",
                    "cursor-pointer"
                  )}
                  onClick={() => isCurrentMonth && onDayClick(day)}
                  onDoubleClick={() =>
                    isCurrentMonth && onDayDoubleClick?.(day)
                  }
                  onMouseEnter={() => onDayHover?.(day)}
                  onMouseLeave={() => onDayHover?.(null)}
                >
                  <span
                    className={cn(
                      "relative z-10 flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full text-sm sm:text-base font-bold transition-all duration-150",
                      // Default
                      "hover:bg-foreground/10",
                      // Normal Day 
                      !isStart && !isEnd && !isWeekend && isCurrentMonth && "text-foreground font-extrabold",
                      // Weekend tint
                      isWeekend && isCurrentMonth && !isStart && !isEnd &&
                        "text-sky-500 font-extrabold",
                      // Today ring
                      today &&
                        "ring-2 ring-sky-400 ring-offset-1 ring-offset-background",
                      // Start node
                      (isCommittedStart || (isStart && !isCommittedStart)) &&
                        isCurrentMonth &&
                        "bg-sky-500 text-white shadow-lg shadow-sky-500/40 scale-110",
                      // End node
                      isCommittedEnd &&
                        isCurrentMonth &&
                        "bg-sky-600 text-white shadow-lg shadow-sky-600/40 scale-110",
                      // In-range (non-start/end)
                      inRange && !isStart && !isEnd && isCurrentMonth &&
                        "text-sky-100",
                      // Inactive month day text color
                      !isCurrentMonth && "text-muted-foreground/70"
                    )}
                  >
                    {format(day, "d")}
                    {/* Note dot */}
                    {dayNotes.length > 0 && (
                      <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" />
                    )}
                  </span>
                </div>
              </TooltipTrigger>
              {dayNotes.length > 0 && (
                <TooltipContent
                  side="top"
                  className="max-w-[200px] text-xs bg-zinc-900 border-zinc-700 text-zinc-100"
                >
                  <p className="font-semibold mb-1 text-amber-400">
                    {format(day, "MMM d")} — {dayNotes.length} note
                    {dayNotes.length > 1 ? "s" : ""}
                  </p>
                  {dayNotes.slice(0, 2).map((n) => (
                    <p key={n.id} className="truncate opacity-80">
                      {n.text}
                    </p>
                  ))}
                  {dayNotes.length > 2 && (
                    <p className="opacity-50">+{dayNotes.length - 2} more…</p>
                  )}
                </TooltipContent>
              )}
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}
