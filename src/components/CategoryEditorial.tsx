"use client";

interface CategoryEditorialProps {
  data: {
    title: string;
    gsmRange?: string;
    description: string;
    usage: string;
    whenToBuy: string;
    feel: string;
    buyingGuide: string;
  };
}

export function CategoryEditorial({ data }: CategoryEditorialProps) {
  return (
    <section className="py-14 md:py-20 px-6 sm:px-10 lg:px-12 border-b border-[#CBC4B5] bg-surface">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Discipline Title & Plain-Language Overview */}
        <div className="lg:col-span-6 space-y-5">
          {data.gsmRange && (
            <span className="inline-block font-mono text-eyebrow uppercase tracking-[0.2em] text-pine bg-[#D9D2C4] border border-pine/20 px-3 py-1 rounded-full tabular-nums">
              Weight Window • {data.gsmRange}
            </span>
          )}
          <h1 className="font-serif text-display leading-[1.06] tracking-[-0.02em] text-[#1C1A18]">
            {data.title}
          </h1>
          <p className="font-sans text-lead text-[#544E46] leading-relaxed max-w-2xl">
            {data.description}
          </p>
        </div>

        {/* Right: 4 Structured Tailoring Cards (Full 1px Selvedge Perimeter, Zero Side-Tab Slop) */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Recommended Garments", value: data.usage },
            { label: "Climate & Season", value: data.whenToBuy },
            { label: "Hand-Feel & Drape", value: data.feel },
            { label: "Cutter's Buying Note", value: data.buyingGuide },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-[#EAE6DD] border border-[#CBC4B5] p-4 space-y-1.5"
            >
              <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#59534B]">
                {item.label}
              </h2>
              <p className="font-sans text-sm text-[#1C1A18] leading-relaxed">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
