"use client";

import { useState, useActionState } from "react";
import { createProduct, generateProductSpecs } from "./actions";

export default function NewProductStudio() {
  const [state, formAction, isPending] = useActionState(createProduct, null);
  const [compositionFields, setCompositionFields] = useState([
    { fiber: "Linen", percentage: 100 },
  ]);
  const [specs, setSpecs] = useState<Record<string, string | number>>({});
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAI = async () => {
    const raw = prompt(
      "Enter verified mill sheet details (e.g. '100% pure flax linen woven in Bhagalpur, 185 GSM, 148 cm total width / 142 cm usable width'):"
    );
    if (!raw) return;
    setIsGenerating(true);
    try {
      const generated = await generateProductSpecs(raw);
      setSpecs(generated);
    } catch {
      alert("AI draft generation failed.");
    }
    setIsGenerating(false);
  };

  const totalPct = compositionFields.reduce(
    (acc, f) => acc + (Number(f.percentage) || 0),
    0
  );

  return (
    <div className="p-8 md:p-10 max-w-4xl mx-auto">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <h1 className="font-serif text-4xl mb-2 text-umber">
            Product Studio
          </h1>
          <p className="font-mono text-xs uppercase text-bark">
            Compliance-gated single-bolt listing
          </p>
        </div>
        <button
          type="button"
          onClick={handleAI}
          disabled={isGenerating}
          className="min-h-[44px] bg-surface border border-selvedge text-umber px-5 py-2 rounded-full font-mono text-xs uppercase tracking-wider hover:border-umber transition-colors"
        >
          {isGenerating ? "Drafting..." : "AI Draft from Mill Sheet"}
        </button>
      </div>

      <form
        action={formAction}
        className="space-y-8 bg-chalk p-8 rounded-2xl border border-hemp"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="prod-title"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Title
            </label>
            <input
              id="prod-title"
              name="title"
              defaultValue={specs.title}
              required
              className="luxury-input"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="prod-slug"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Slug
            </label>
            <input
              id="prod-slug"
              name="slug"
              defaultValue={specs.slug}
              required
              className="luxury-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="prod-origin"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Verified Mill / Region Origin
            </label>
            <input
              id="prod-origin"
              name="origin"
              defaultValue={specs.origin || "Mithila Partner Mill, India"}
              required
              className="luxury-input"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="prod-weave"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Weave Construction
            </label>
            <input
              id="prod-weave"
              name="weave"
              defaultValue={specs.weave || "Balanced Plain Weave"}
              required
              className="luxury-input"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="prod-description"
            className="text-xs font-mono uppercase tracking-wider text-bark"
          >
            Tailoring Description
          </label>
          <textarea
            id="prod-description"
            name="description"
            defaultValue={specs.description}
            required
            rows={4}
            className="luxury-input resize-none"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="prod-price"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Price /m (INR)
            </label>
            <input
              id="prod-price"
              name="price"
              type="number"
              step="0.01"
              required
              className="luxury-input font-mono tabular-nums"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="prod-gsm"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              GSM
            </label>
            <input
              id="prod-gsm"
              name="gsm"
              type="number"
              defaultValue={specs.gsm}
              required
              className="luxury-input font-mono tabular-nums"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="prod-total-width"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Total Width (cm)
            </label>
            <input
              id="prod-total-width"
              name="total_width_cm"
              type="number"
              defaultValue={specs.width_cm || 148}
              required
              className="luxury-input font-mono tabular-nums"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="prod-usable-width"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Usable Width (cm)
            </label>
            <input
              id="prod-usable-width"
              name="usable_width_cm"
              type="number"
              defaultValue={142}
              required
              className="luxury-input font-mono tabular-nums"
            />
          </div>
        </div>

        {/* Dynamic Composition Array */}
        <div className="pt-6 border-t border-hemp">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-mono uppercase tracking-wider text-bark">
              Exact Fiber Composition (Must Sum to 100%)
            </span>
            <span
              className={`text-xs font-mono tabular-nums ${
                totalPct === 100 ? "text-laurel font-medium" : "text-[#8C332B]"
              }`}
            >
              Total: {totalPct}%
            </span>
          </div>

          <div className="space-y-3">
            {compositionFields.map((field, idx) => (
              <div key={idx} className="flex gap-3 items-center">
                <select
                  name="fiber[]"
                  aria-label={`Fiber ${idx + 1}`}
                  value={field.fiber}
                  onChange={(e) => {
                    const newF = [...compositionFields];
                    newF[idx].fiber = e.target.value;
                    setCompositionFields(newF);
                  }}
                  className="luxury-input flex-1"
                >
                  <option value="Linen">Linen</option>
                  <option value="Cotton">Cotton</option>
                  <option value="Wool">Wool</option>
                  <option value="Silk">Silk</option>
                  <option value="Viscose">Viscose</option>
                  <option value="Polyester">Polyester</option>
                </select>
                <input
                  type="number"
                  name="percentage[]"
                  aria-label={`Fiber ${idx + 1} percentage`}
                  value={field.percentage}
                  onChange={(e) => {
                    const newF = [...compositionFields];
                    newF[idx].percentage = parseInt(e.target.value) || 0;
                    setCompositionFields(newF);
                  }}
                  className="luxury-input w-28 text-right font-mono tabular-nums"
                />
                {compositionFields.length > 1 && (
                  <button
                    type="button"
                    aria-label="Remove fiber row"
                    onClick={() =>
                      setCompositionFields(
                        compositionFields.filter((_, i) => i !== idx)
                      )
                    }
                    className="min-w-[40px] min-h-[40px] rounded-lg border border-selvedge text-bark hover:text-umber font-mono"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setCompositionFields([
                  ...compositionFields,
                  { fiber: "Cotton", percentage: 0 },
                ])
              }
              className="text-xs font-mono uppercase tracking-wider text-pine hover:underline"
            >
              + Add Blend Fiber
            </button>
          </div>
        </div>

        {state?.error && (
          <p role="alert" className="text-[#8C332B] text-sm font-medium">
            {state.error}
          </p>
        )}

        <div className="flex items-center justify-between pt-6 border-t border-hemp">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              name="is_published"
              className="accent-pine w-4 h-4"
            />
            <span className="text-sm font-medium text-umber">
              Pass compliance gate &amp; publish active
            </span>
          </label>
          <button
            type="submit"
            disabled={isPending || totalPct !== 100}
            className="luxury-button disabled:opacity-50"
          >
            {isPending ? "Validating & Saving..." : "Save Fabric Listing"}
          </button>
        </div>
      </form>
    </div>
  );
}
