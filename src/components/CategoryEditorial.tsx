"use client";

interface CategoryEditorialProps {
  data: {
    title: string;
    heroImage?: string;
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
    <section className="py-12 md:py-16 px-6 sm:px-10 lg:px-12 border-b border-[#CBC4B5] bg-surface">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Discipline Title, Overview & 4 Structured Tailoring Cards */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-4">
            {data.gsmRange && (
              <span className="inline-block font-mono text-eyebrow uppercase tracking-[0.2em] text-pine bg-[#D9D2C4] border border-pine/20 px-3 py-1 rounded-full tabular-nums">
                Calibrated Weight Window • {data.gsmRange}
              </span>
            )}
            <h1 className="font-serif text-display leading-[1.06] tracking-[-0.02em] text-[#1C1A18]">
              {data.title}
            </h1>
            <p className="font-sans text-lead text-[#544E46] leading-relaxed max-w-2xl">
              {data.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

        {/* Right: Framed Selvedge Matting Weave Photograph (Matches Hero & Product Cards) */}
        {data.heroImage && (
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#EAE6DD] border border-[#CBC4B5] p-3.5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#DDD8CD] border border-[#CBC4B5] relative">
                <img
                  src={data.heroImage}
                  alt={`${data.title} — Single-Bolt Weave Inspection`}
                  width={1200}
                  height={896}
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 px-3 py-1.5 rounded-md bg-[#1C1A18]/85 text-[#E6E2D8] font-mono text-[11px] uppercase tracking-[0.06em] flex items-center justify-between">
                  <span>Single Dye-Lot Continuity</span>
                  <span>0.5m–19.9m Cuts</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
