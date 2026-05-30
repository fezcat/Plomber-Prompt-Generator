# AI Prompt Generator

Modern, single-page React + TypeScript prompt generator for FLUX, Midjourney, GPT image style models and Stable Diffusion.

## Features

- Frontend-only mock prompt generation.
- Photorealistic, cinematic, analog film, anime, product, surreal and custom modes.
- Camera, lighting, lens, aspect ratio, quality and prompt length controls.
- Selectable detail packs for target model, visual medium, gender, age, role, body type, hair, expression, categorized clothing, styling, categorized poses, place, background, device, era, color grading, texture and scene details.
- Custom text input under each selectable control, so manual details are merged into the generated prompt.
- Reference identity preservation toggle for GPT Image 2 and Nano Banana 2 workflows.
- Main prompt, negative prompt, model tips and JSON output.
- Randomize, enhance, copy, clear, history and favorites.
- Utility-first Tailwind CSS UI with API-ready prompt generation functions.
- Semantic Prompt Intelligence Engine for media inference, camera logic, intended imperfections, conflict resolution and smarter negative prompts.
- No broad NSFW filter in the mock generator; only hard safety redirects remain for minors, hidden-camera or non-consensual/private-space cues.

## Run

```bash
npm install
npm run dev
```

The app uses local state only. The `prepareApiPayload` function in `src/utils/promptGenerator.ts` is the intended connection point for a future OpenAI, Grok, Gemini or custom LLM API endpoint.

## Semantic engine

The rule-based semantic layer lives in `src/utils/semanticEngine.ts`:

- `analyzeUserIntent(input, selectedOptions)`
- `inferVisualLogic(analysis)`
- `generatePromptFromAnalysis(analysis, visualLogic)`
- `resolveConflicts(analysis, visualLogic)`
- `buildNegativePrompt(analysis, visualLogic)`

It can infer aesthetics such as early Facebook uploads, surveillance stills, luxury perfume ads, liminal corridors, phone flash photos, paparazzi shots and webcam stills. It also removes intended imperfections from the negative prompt when those flaws are part of the requested aesthetic.

## Suggested API shape for later

```ts
POST /api/generate-prompt
{
  "provider": "openai",
  "modelTarget": "Cinematic",
  "input": { "...formState": "..." }
}
```

The endpoint should return the same shape as `GeneratedPrompt` so the frontend can swap from mock generation to real model output without changing UI components.

---
title: Prompt Generator
emoji: 🎨
colorFrom: blue
colorTo: purple
sdk: static
app_build_command: npm run build
app_file: dist/index.html
pinned: false
---
