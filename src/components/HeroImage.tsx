"use client";

import Image from "next/image";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const MONTH_IMAGES: Record<number, string> = {
  0: "https://images.unsplash.com/photo-1418985991508-e47386d96a71?q=80&w=1200",
  1: "https://images.unsplash.com/photo-1478719059408-592965723cbc?q=80&w=1200",
  2: "https://picsum.photos/id/1018/1200/800",
  3: "https://picsum.photos/id/1043/1200/800",
  4: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=1200",
  5: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200",
  6: "https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?q=80&w=1200",
  7: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200",
  8: "https://images.unsplash.com/photo-1428592953211-077101b2021b?q=80&w=1200",
  9: "https://picsum.photos/id/119/1200/800",
  10: "https://images.unsplash.com/photo-1483086431886-3590a88317fe?q=80&w=1200",
  11: "https://picsum.photos/id/1036/1200/800",
};

const MONTH_ACCENTS: Record<number, { from: string; to: string; text: string }> = {
  0: { from: "from-sky-600", to: "to-blue-700", text: "text-sky-100" },
  1: { from: "from-indigo-600", to: "to-blue-800", text: "text-indigo-100" },
  2: { from: "from-pink-500", to: "to-rose-600", text: "text-pink-50" },
  3: { from: "from-emerald-500", to: "to-teal-600", text: "text-emerald-50" },
  4: { from: "from-green-500", to: "to-emerald-700", text: "text-green-50" },
  5: { from: "from-amber-500", to: "to-yellow-600", text: "text-amber-50" },
  6: { from: "from-orange-500", to: "to-amber-600", text: "text-orange-50" },
  7: { from: "from-yellow-500", to: "to-orange-500", text: "text-yellow-50" },
  8: { from: "from-teal-500", to: "to-cyan-600", text: "text-teal-50" },
  9: { from: "from-violet-500", to: "to-purple-700", text: "text-violet-50" },
  10: { from: "from-slate-500", to: "to-gray-700", text: "text-slate-100" },
  11: { from: "from-blue-600", to: "to-indigo-800", text: "text-blue-100" },
};

interface HeroImageProps {
  currentMonth: Date;
  className?: string;
}

export default function HeroImage({ currentMonth, className }: HeroImageProps) {
  const monthIndex = currentMonth.getMonth();
  const src = MONTH_IMAGES[monthIndex];
  const accent = MONTH_ACCENTS[monthIndex];

  return (
    <div className={cn("relative w-full overflow-hidden rounded-t-2xl", className)}>


      {/* Image */}
      <div className="relative h-44 sm:h-52 md:h-60 mt-5">
        <img
          src={src}
          alt={format(currentMonth, "MMMM yyyy")}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
        />
        {/* Gradient overlay bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {/* Diagonal accent shape - mimicking the wall calendar blue triangle */}
        <div
          className={cn(
            "absolute bottom-0 right-0 w-48 sm:w-56 md:w-64",
            "clip-diagonal"
          )}
          style={{
            background: `linear-gradient(135deg, transparent 40%, var(--accent-color) 40%)`,
          }}
        />
        {/* Month label */}
        <div className="absolute bottom-0 right-0 p-4 flex flex-col items-end">
          <div
            className={cn(
              "px-4 py-2 rounded-tl-xl rounded-br-none rounded-tr-none rounded-bl-none",
              "bg-gradient-to-br",
              accent.from,
              accent.to,
              "shadow-lg"
            )}
          >
            <p className={cn("text-[10px] font-bold tracking-widest uppercase opacity-80", accent.text)}>
              {format(currentMonth, "yyyy")}
            </p>
            <p className={cn("text-lg sm:text-xl font-black tracking-wider uppercase leading-none", accent.text)}>
              {format(currentMonth, "MMMM")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
