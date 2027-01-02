# Nano Banana Quota & Image Generation Alternatives (2027-01-02)

## 1. Which Quota Was Exhausted?

**Antigravity's built-in `generate_image` tool quota was exhausted — NOT your `.env.local` `GEMINI_API_KEY`.**

- During the Wave 1 parallel image run (`image-generator` subagents), Antigravity's built-in `generate_image` tool (powered by Nano Banana inside the IDE's managed account quota) returned:
  > `RESOURCE_EXHAUSTED (HTTP 429): You have exhausted your capacity on this model. Your quota will reset after 4h19m.`
- Your project's `.env.local` contains `GEMINI_API_KEY` (verified present without reading the secret value). Antigravity's built-in `image-generator` subagent does **not** use `.env.local` keys; your Google AI Studio / Gemini API key operates under its own **independent project quota and billing tier**.

---

## 2. Available Ways to Generate Images With Nano Banana / Gemini Right Now

Primary sources verified via Context7 (`/googleapis/js-genai` — `codegen_instructions.md`, `src/types.ts`, `image-response-format.ts`) and Google AI / Gemini API documentation (`ai.google.dev`):

| Option | Quota Used | Best For | Key Details / Cost |
|---|---|---|---|
| **1. Direct `@google/genai` SDK (Nano Banana API)** | Your `.env.local` `GEMINI_API_KEY` (Google AI Studio billing/tier) | Immediate custom `16:9` / `2K` studio scenes (`product` + `blog` covers) | Models: **`gemini-2.5-flash-image`** (fast Nano Banana, ~$0.034/1K standard, ~$0.050/2K) and **`gemini-3-pro-image-preview`** (Nano Banana Pro for high-fidelity textures & multi-turn edits). |
| **2. Gemini Batch API (`ai.batches.create` / JSONL)** | Your `GEMINI_API_KEY` Batch Enqueued Token quota | Bulk regenerating `17+` blog scenes or `2K` product queues (`media-audit/prompts.json`) | **Flat 50% discount** vs. standard pay-as-you-go (~$0.017/1K Flash image). Target turnaround `< 24h` asynchronously via inline JSON (`< 20 MB`) or uploaded `.jsonl`. |
| **3. `google-creative` MCP (`generate_image_imagen3`)** | Configured Gemini API key inside MCP | Quick one-off `16:9` / `1:1` / `9:16` editorial photos inside Antigravity | Calls Imagen 3 directly (`aspectRatio` + `prompt`). Separate from Antigravity's built-in Nano Banana quota. |
| **4. Wait for Antigravity Built-In Reset** | Antigravity managed quota | Zero extra API spend | Resets ~4h19m after the 429 timestamp (`2027-01-02T08:25Z` → ~`12:45Z` / `18:15 IST`). |
| **5. Google AI Studio / Google Flow Web UI** | Google account web quota | Manual art direction & prompt iteration | Free/subscription browser generation; download and run through our local `sharp` WebP + OG card scripts. |

---

## 3. Current `@google/genai` SDK Guidance (via Context7 `/googleapis/js-genai`)

- **Model IDs:**
  - Fast image generation & editing (Nano Banana): `gemini-2.5-flash-image`
  - High-quality / reasoning-backed image generation & editing (Nano Banana Pro): `gemini-3-pro-image-preview`
  - Do **not** use deprecated `gemini-1.5-*` or `gemini-pro`.
- **Important SDK Note (`codegen_instructions.md`):**
  - The latest `@google/genai` docs recommend the Interactions API with `response_format: { type: 'image', aspect_ratio: '16:9', image_size: '2K', mime_type: 'image/png' }` and reading `interaction.output_image` (noting `response_modalities` is deprecated in the Interactions API).
  - For standard `ai.models.generateContent`, `ImageConfig` accepts `aspectRatio` (`"16:9"`, `"4:3"`, `"1:1"`, etc.) and `imageSize` (`"1K"`, `"2K"`, `"4K"`).
  - Note: For `generateImages` (Imagen 3), `model: 'imagen-3.0-generate-002'` is also supported.
- **Safety / Quota Handling:**
  - Space sequential calls cleanly (or use **Batch API**) to avoid project-level RPM `429 RESOURCE_EXHAUSTED` bursts.
  - Keep `GEMINI_API_KEY` server-only (never `NEXT_PUBLIC_`, never commit scripts containing raw keys).

---

## 4. Recommended Next Step for Fabriclicious

1. If you want **zero extra API cost**: keep the live **19-scene + 56 baked-in OG JPEG** setup now, then generate the remaining custom scenes after **~18:15 IST** when Antigravity's built-in quota resets.
2. If you want the remaining custom **`16:9` / `2K` scenes generated right now**: run a one-shot Node script against `GEMINI_API_KEY` using `@google/genai` **Batch API** (`50%` off — 17 × `2K` scenes ≈ `~$0.43` total, plus `media-audit/prompts.json` SKU images in the same batch!), then re-run our local `sharp` WebP + OG generator.

---

## Sources
- Context7 `/googleapis/js-genai` (`codegen_instructions.md`, `src/types.ts`, `src/gaos/models/interactions/image-response-format.ts`, `sdk-samples/batch_embedding_file.ts`)
- [Gemini API Image Generation Documentation (`ai.google.dev`)](https://ai.google.dev/gemini-api/docs/image-generation)
- [Gemini API Batch Mode (`ai.google.dev`)](https://ai.google.dev/gemini-api/docs/batch-api)
- [Gemini API Rate Limits & Quotas (`ai.google.dev`)](https://ai.google.dev/gemini-api/docs/rate-limits)
