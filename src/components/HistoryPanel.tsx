import type { GeneratedPrompt, UiLanguage } from "../types";
import { Icon } from "./Icon";

interface HistoryPanelProps {
  history: GeneratedPrompt[];
  activeId?: string;
  onSelect: (prompt: GeneratedPrompt) => void;
  onToggleFavorite: (id: string) => void;
  uiLanguage: UiLanguage;
}

const tr: Record<string, string> = {
  "Prompt history": "Prompt geçmişi",
  Last: "Son",
  "Generated prompts will be saved here. Keep the best ones with the star button.": "Üretilen promptlar burada saklanır. En iyilerini yıldız butonuyla favorile.",
  "Use this prompt": "Bu promptu kullan",
  "Remove from favorites": "Favorilerden çıkar",
  "Add to favorites": "Favorilere ekle"
};

export function HistoryPanel({ history, activeId, onSelect, onToggleFavorite, uiLanguage }: HistoryPanelProps) {
  const label = (value: string) => (uiLanguage === "Turkish" ? tr[value] ?? value : value);

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/55 p-4 shadow-panel backdrop-blur md:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon name="clock" className="h-4 w-4 text-cyan-200" />
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-200">{label("Prompt history")}</h2>
        </div>
        <span className="rounded-full border border-white/10 px-2 py-1 text-xs text-slate-400">
          {label("Last")} {Math.min(history.length, 5)}
        </span>
      </div>

      {history.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 p-4 text-sm leading-6 text-slate-500">
          {label("Generated prompts will be saved here. Keep the best ones with the star button.")}
        </p>
      ) : (
        <div className="space-y-2">
          {history.slice(0, 5).map((item) => (
            <article
              key={item.id}
              className={`group rounded-xl border p-3 transition ${
                activeId === item.id
                  ? "border-cyan-300/60 bg-cyan-300/10"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20"
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  className="min-w-0 flex-1 text-left"
                  type="button"
                  onClick={() => onSelect(item)}
                  title={label("Use this prompt")}
                >
                  <h3 className="truncate text-sm font-medium text-white">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">{item.mainPrompt}</p>
                </button>
                <button
                  className="icon-button h-8 w-8 shrink-0"
                  type="button"
                  title={item.isFavorite ? label("Remove from favorites") : label("Add to favorites")}
                  onClick={() => onToggleFavorite(item.id)}
                >
                  <Icon name="star" filled={item.isFavorite} className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
