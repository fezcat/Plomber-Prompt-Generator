import type { GeneratedPrompt, UiLanguage } from "../types";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

interface OutputPanelProps {
  prompt: GeneratedPrompt | null;
  copied: boolean;
  copiedJson: boolean;
  onCopy: () => void;
  onCopyJson: () => void;
  onPromptEdit: (value: string) => void;
  onToggleFavorite: (id: string) => void;
  uiLanguage: UiLanguage;
}

const tr: Record<string, string> = {
  "Your generated prompt will appear here": "Üretilen prompt burada görünecek",
  "Start with a short idea, pick a mode, then generate a clean English prompt with model tips and structured JSON.": "Kısa bir fikir yaz, mod seç ve model ipuçlarıyla yapılandırılmış JSON içeren temiz bir İngilizce prompt üret.",
  "Generated output": "Üretilen çıktı",
  "Remove from favorites": "Favorilerden çıkar",
  "Add to favorites": "Favorilere ekle",
  "Copied!": "Kopyalandı!",
  "Copy Prompt": "Promptu Kopyala",
  "Safety Adjustment": "Güvenlik düzeltmesi",
  "Final Prompt": "Hazır Prompt",
  "Caption Idea": "Caption fikri",
  "Negative Prompt": "Negatif Prompt",
  "Model Tips": "Model ipuçları",
  "Semantic Read": "Semantik okuma",
  Medium: "Medya",
  Camera: "Kamera",
  Quality: "Kalite",
  Lighting: "Işık",
  Composition: "Kompozisyon",
  Mood: "Duygu",
  "Intended imperfections: ": "İstenen kusurlar: ",
  "Prompt JSON": "Prompt JSON",
  "Copy JSON": "JSON Kopyala"
};

export function OutputPanel({
  prompt,
  copied,
  copiedJson,
  onCopy,
  onCopyJson,
  onPromptEdit,
  onToggleFavorite,
  uiLanguage
}: OutputPanelProps) {
  const label = (value: string) => (uiLanguage === "Turkish" ? tr[value] ?? value : value);

  if (!prompt) {
    return (
      <section className="flex min-h-[520px] items-center justify-center rounded-2xl border border-white/10 bg-slate-900/65 p-6 shadow-panel backdrop-blur">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-200/20 bg-cyan-300/10 text-cyan-100">
            <Icon name="spark" className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-semibold text-white">{label("Your generated prompt will appear here")}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            {label("Start with a short idea, pick a mode, then generate a clean English prompt with model tips and structured JSON.")}
          </p>
        </div>
      </section>
    );
  }

  const json = JSON.stringify(prompt.promptJson, null, 2);

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/65 p-4 shadow-panel backdrop-blur md:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-cyan-200">{label("Generated output")}</p>
          <h2 className="mt-1 text-xl font-semibold text-white">{prompt.title}</h2>
        </div>
        <div className="flex gap-2">
          <button
            className="icon-button"
            type="button"
            title={prompt.isFavorite ? label("Remove from favorites") : label("Add to favorites")}
            onClick={() => onToggleFavorite(prompt.id)}
          >
            <Icon name="star" filled={prompt.isFavorite} />
          </button>
          <button className="btn-secondary" type="button" onClick={onCopy}>
            <Icon name="copy" />
            {copied ? label("Copied!") : label("Copy Prompt")}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {prompt.safetyMessage ? (
          <OutputBlock title={label("Safety Adjustment")}>
            <p className="text-sm leading-7 text-amber-100">{prompt.safetyMessage}</p>
          </OutputBlock>
        ) : null}

        <OutputBlock title={label("Final Prompt")}>
          <textarea
            className="min-h-56 w-full resize-y rounded-xl border border-white/10 bg-slate-950/70 p-3 text-sm leading-7 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/10"
            value={prompt.mainPrompt}
            onChange={(event) => onPromptEdit(event.target.value)}
            spellCheck={false}
          />
        </OutputBlock>

        {prompt.captionIdea ? (
          <OutputBlock title={label("Caption Idea")}>
            <p className="text-sm leading-7 text-amber-100">{prompt.captionIdea}</p>
          </OutputBlock>
        ) : null}

        <OutputBlock title={label("Negative Prompt")}>
          <p className="text-sm leading-7 text-rose-100/90">{prompt.negativePrompt}</p>
        </OutputBlock>

        <OutputBlock title={label("Model Tips")}>
          <ul className="space-y-2 text-sm leading-6 text-slate-300">
            {prompt.modelTips.map((tip) => (
              <li key={tip} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </OutputBlock>

        <OutputBlock title={label("Semantic Read")}>
          <div className="grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
            <SemanticItem label={label("Medium")} value={prompt.analysis.visualMedium} />
            <SemanticItem label={label("Camera")} value={prompt.analysis.cameraBehavior} />
            <SemanticItem label={label("Quality")} value={prompt.analysis.qualityProfile} />
            <SemanticItem label={label("Lighting")} value={prompt.analysis.lightingProfile} />
            <SemanticItem label={label("Composition")} value={prompt.analysis.compositionStyle} />
            <SemanticItem label={label("Mood")} value={prompt.analysis.emotionalTone} />
          </div>
          {prompt.analysis.intendedImperfections.length > 0 ? (
            <div className="mt-3 rounded-lg border border-white/10 bg-slate-950/50 p-3 text-xs leading-5 text-slate-400">
              <span className="text-slate-200">{label("Intended imperfections: ")}</span>
              {prompt.analysis.intendedImperfections.join(", ")}
            </div>
          ) : null}
        </OutputBlock>

        <OutputBlock
          title={label("Prompt JSON")}
          icon="code"
          action={
            <button className="btn-secondary min-h-9 px-2 py-1 text-xs" type="button" onClick={onCopyJson}>
              <Icon name="copy" className="h-3.5 w-3.5" />
              {copiedJson ? label("Copied!") : label("Copy JSON")}
            </button>
          }
        >
          <pre className="max-h-80 overflow-auto rounded-xl bg-slate-950/80 p-4 text-xs leading-6 text-emerald-100">
            {json}
          </pre>
        </OutputBlock>
      </div>
    </section>
  );
}

interface SemanticItemProps {
  label: string;
  value: string;
}

function SemanticItem({ label, value }: SemanticItemProps) {
  return (
    <div className="rounded-lg border border-white/10 bg-slate-950/45 p-3">
      <p className="text-[0.65rem] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 leading-5 text-slate-200">{value}</p>
    </div>
  );
}

interface OutputBlockProps {
  title: string;
  icon?: "code";
  action?: ReactNode;
  children: ReactNode;
}

function OutputBlock({ title, icon, action, children }: OutputBlockProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
          {icon ? <Icon name={icon} className="h-3.5 w-3.5" /> : null}
          {title}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
