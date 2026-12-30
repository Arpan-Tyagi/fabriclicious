"use client";

import { useState, useActionState } from "react";
import { createBlog, generateArticle } from "./actions";

export default function NewBlogStudio() {
  const [state, formAction, isPending] = useActionState(createBlog, null);
  const [content, setContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAI = async () => {
    const topic = prompt(
      "Enter technical tailoring topic (e.g. 'Pressing pure flax linen collars', 'True-bias grain layout'):"
    );
    if (!topic) return;
    setIsGenerating(true);
    try {
      const generated = await generateArticle(topic);
      setContent(generated);
    } catch {
      alert("Article draft generation failed.");
    }
    setIsGenerating(false);
  };

  return (
    <div className="p-8 md:p-10 max-w-4xl mx-auto">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <h1 className="font-serif text-4xl mb-2 text-umber">
            Journal Studio
          </h1>
          <p className="font-mono text-xs uppercase text-bark">
            Draft a technical tailoring article
          </p>
        </div>
        <button
          type="button"
          onClick={handleAI}
          disabled={isGenerating}
          className="min-h-[44px] bg-surface border border-selvedge text-umber px-5 py-2 rounded-full font-mono text-xs uppercase tracking-wider hover:border-umber transition-colors"
        >
          {isGenerating ? "Drafting..." : "AI Technical Draft"}
        </button>
      </div>

      <form
        action={formAction}
        className="space-y-6 bg-chalk p-8 rounded-2xl border border-hemp"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="blog-title"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Title
            </label>
            <input
              id="blog-title"
              name="title"
              required
              className="luxury-input"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="blog-slug"
              className="text-xs font-mono uppercase tracking-wider text-bark"
            >
              Slug
            </label>
            <input
              id="blog-slug"
              name="slug"
              required
              className="luxury-input"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="blog-excerpt"
            className="text-xs font-mono uppercase tracking-wider text-bark"
          >
            Excerpt
          </label>
          <textarea
            id="blog-excerpt"
            name="excerpt"
            required
            rows={2}
            className="luxury-input resize-none"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="blog-content"
            className="text-xs font-mono uppercase tracking-wider text-bark"
          >
            Content (Markdown)
          </label>
          <textarea
            id="blog-content"
            name="content"
            required
            rows={15}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="luxury-input font-mono text-sm"
          />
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
              Publish immediately
            </span>
          </label>
          <button
            type="submit"
            disabled={isPending}
            className="luxury-button disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save Article"}
          </button>
        </div>
      </form>
    </div>
  );
}
