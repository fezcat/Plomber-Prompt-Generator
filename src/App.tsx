import { useEffect, useMemo, useState } from "react";
import { ControlsPanel } from "./components/ControlsPanel";
import { HistoryPanel } from "./components/HistoryPanel";
import { OutputPanel } from "./components/OutputPanel";
import { defaultFormState } from "./data/options";
import type { GeneratedPrompt, LockSection, PromptFormState } from "./types";
import { createPrompt, prepareApiPayload, randomizePromptState } from "./utils/promptGenerator";

const serializePrompt = (prompt: GeneratedPrompt) => prompt.mainPrompt;

const tr: Record<string, string> = {
  Model: "Model",
  History: "Geçmiş",
  Favorites: "Favoriler",
  "Future API payload preview": "Gelecek API payload önizlemesi"
};

const resetSectionFields: Record<LockSection, Array<keyof PromptFormState>> = {
  core: ["idea", "ideaType", "targetModel", "targetModelCustom", "preserveReferenceIdentity", "mode", "customStyle", "memeCategory", "lockPromptMode"],
  subject: [
    "subjectDetails",
    "subjectGender",
    "subjectGenderCustom",
    "agePresentation",
    "agePresentationCustom",
    "rolePreset",
    "roleCustom",
    "bodyTypePreset",
    "bodyTypeCustom",
    "hairstylePreset",
    "hairstyleCustom",
    "expressionPreset",
    "expressionCustom",
    "subjectCountPreset",
    "subjectCountCustom",
    "groupCompositionPreset",
    "groupCompositionCustom",
    "interactionPreset",
    "interactionCustom",
    "ethnicityPreset",
    "ethnicityCustom",
    "skinTonePreset",
    "skinToneCustom",
    "skinTexturePreset",
    "skinTextureCustom",
    "faceShapePreset",
    "faceShapeCustom",
    "facialStructurePreset",
    "facialStructureCustom",
    "nosePreset",
    "noseCustom",
    "eyeShapePreset",
    "eyeShapeCustom",
    "eyeColorPreset",
    "eyeColorCustom",
    "eyebrowPreset",
    "eyebrowCustom",
    "lipShapePreset",
    "lipShapeCustom",
    "hairColorPreset",
    "hairColorCustom",
    "hairTexturePreset",
    "hairTextureCustom",
    "distinctiveFeaturePreset",
    "distinctiveFeatureCustom",
    "makeupStylePreset",
    "makeupBasePreset",
    "makeupEyePreset",
    "makeupLipPreset",
    "makeupCheekPreset",
    "makeupBrowLashPreset",
    "makeupFinishPreset",
    "makeupCustom",
    "memeSubject",
    "memeSituation",
    "memeExpression",
    "memeComedicStyle",
    "memeCameraStyle",
    "memeCaptionIdea"
  ],
  pose: [
    "posePreset",
    "poseCategory",
    "modelCameraPosePreset",
    "modelCameraPoseCustom",
    "modelMoodPreset",
    "modelMoodCustom",
    "poseCustom"
  ],
  clothing: [
    "clothingCategory",
    "clothingPreset",
    "clothingCustom",
    "accessoryPreset",
    "accessoryCustom",
    "topPreset",
    "topCustom",
    "bottomPreset",
    "bottomCustom",
    "shoesPreset",
    "shoesCustom",
    "wardrobePreset",
    "wardrobeCustom"
  ],
  scene: ["environment", "placePreset", "placeCustom", "backgroundPreset", "backgroundCustom", "sceneDetailPreset", "sceneDetailCustom", "eraPreset", "eraCustom"],
  camera: ["cameraAngle", "cameraAngleCustom", "lighting", "lightingCustom", "lens", "lensCustom", "visualMediumPreset", "visualMediumCustom", "framingPreset", "framingCustom", "devicePreset", "deviceCustom"],
  finish: ["styleIntensity", "styleIntensityCustom", "aspectRatio", "aspectRatioCustom", "qualityLevel", "qualityLevelCustom", "promptLength", "mood", "colorPalette", "colorGradePreset", "colorGradeCustom", "texturePreset", "textureCustom"],
  advanced: ["negativePrompt", "extraInstructions"]
};

function App() {
  const [form, setForm] = useState<PromptFormState>(defaultFormState);
  const [currentPrompt, setCurrentPrompt] = useState<GeneratedPrompt | null>(null);
  const [history, setHistory] = useState<GeneratedPrompt[]>([]);
  const [copied, setCopied] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const favoriteCount = useMemo(() => history.filter((item) => item.isFavorite).length, [history]);

  const updateForm = <K extends keyof PromptFormState>(key: K, value: PromptFormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const updateSectionLock = (section: LockSection, locked: boolean) => {
    setForm((previous) => ({
      ...previous,
      lockedSections: {
        ...previous.lockedSections,
        [section]: locked
      }
    }));
  };

  const resetSection = (section: LockSection) => {
    setForm((previous) => {
      const next = { ...previous };
      resetSectionFields[section].forEach((field) => {
        (next as Record<keyof PromptFormState, PromptFormState[keyof PromptFormState]>)[field] = defaultFormState[field];
      });
      return next;
    });
  };

  const resetAllControls = () => {
    setForm(defaultFormState);
  };

  const savePrompt = (prompt: GeneratedPrompt) => {
    setCurrentPrompt(prompt);
    setHistory((previous) => [prompt, ...previous.filter((item) => item.id !== prompt.id)].slice(0, 5));
  };

  const handleGenerate = () => {
    const prompt = createPrompt(form);
    savePrompt(prompt);
  };

  const handleEnhance = () => {
    const prompt = createPrompt(form, true);
    savePrompt(prompt);
  };

  const handleRandomize = () => {
    const randomized = randomizePromptState(form);
    setForm(randomized);
    savePrompt(createPrompt(randomized, true));
  };

  const handleCopy = async () => {
    if (!currentPrompt) {
      return;
    }

    await navigator.clipboard.writeText(serializePrompt(currentPrompt));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleCopyJson = async () => {
    if (!currentPrompt) {
      return;
    }

    await navigator.clipboard.writeText(JSON.stringify(currentPrompt.promptJson, null, 2));
    setCopiedJson(true);
    window.setTimeout(() => setCopiedJson(false), 1600);
  };

  const handlePromptEdit = (value: string) => {
    setCurrentPrompt((previous) => {
      if (!previous) {
        return previous;
      }

      const updated = {
        ...previous,
        mainPrompt: value,
        promptJson: {
          ...previous.promptJson,
          final_prompt: value
        }
      };

      setHistory((items) => items.map((item) => (item.id === previous.id ? updated : item)));
      return updated;
    });
  };

  const handleClear = () => {
    setForm(defaultFormState);
    setCurrentPrompt(null);
    setCopied(false);
    setCopiedJson(false);
  };

  const handleSelectHistory = (prompt: GeneratedPrompt) => {
    setCurrentPrompt(prompt);
  };

  const handleToggleFavorite = (id: string) => {
    setHistory((previous) =>
      previous.map((item) => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item))
    );
    setCurrentPrompt((previous) =>
      previous?.id === id ? { ...previous, isFavorite: !previous.isFavorite } : previous
    );
  };

  useEffect(() => {
    if (!currentPrompt) {
      return;
    }

    const regenerated = createPrompt(form);
    setCurrentPrompt(regenerated);
    setHistory((previous) => [regenerated, ...previous.filter((item) => item.id !== currentPrompt.id)].slice(0, 5));
  }, [form.preserveReferenceIdentity]);

  const futureApiPayload = prepareApiPayload(form);
  const label = (value: string) => (form.uiLanguage === "Turkish" ? tr[value] ?? value : value);

  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,1),rgba(2,6,23,1)_52%,rgba(8,13,30,1)),linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:auto,44px_44px,44px_44px]" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col justify-between gap-5 py-3 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-semibold text-white sm:text-5xl">Prompt Generator</h1>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2 text-center shadow-glow">
            <Metric label={label("Model")} value={form.targetModel} />
            <Metric label={label("History")} value={String(history.length)} />
            <Metric label={label("Favorites")} value={String(favoriteCount)} />
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(420px,1.05fr)]">
          <div className="space-y-6">
            <ControlsPanel
              form={form}
              copied={copied}
              hasOutput={Boolean(currentPrompt)}
              onChange={updateForm}
              onGenerate={handleGenerate}
              onRandomize={handleRandomize}
              onEnhance={handleEnhance}
              onCopy={handleCopy}
              onClear={handleClear}
              onResetAll={resetAllControls}
              onSectionLockChange={updateSectionLock}
              onSectionReset={resetSection}
            />
            <HistoryPanel
              history={history}
              activeId={currentPrompt?.id}
              onSelect={handleSelectHistory}
              onToggleFavorite={handleToggleFavorite}
              uiLanguage={form.uiLanguage}
            />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <OutputPanel
              prompt={currentPrompt}
              copied={copied}
              copiedJson={copiedJson}
              onCopy={handleCopy}
              onCopyJson={handleCopyJson}
              onPromptEdit={handlePromptEdit}
              onToggleFavorite={handleToggleFavorite}
              uiLanguage={form.uiLanguage}
            />
            <details className="rounded-2xl border border-white/10 bg-slate-900/45 p-4 text-sm text-slate-400">
              <summary className="cursor-pointer text-slate-200">{label("Future API payload preview")}</summary>
              <pre className="mt-3 max-h-48 overflow-auto rounded-xl bg-slate-950/80 p-3 text-xs leading-5 text-slate-300">
                {JSON.stringify(futureApiPayload, null, 2)}
              </pre>
            </details>
          </aside>
        </div>
      </div>
    </main>
  );
}

interface MetricProps {
  label: string;
  value: string;
}

function Metric({ label, value }: MetricProps) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-950/70 px-3 py-2">
      <p className="text-[0.65rem] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-slate-100">{value}</p>
    </div>
  );
}

export default App;
