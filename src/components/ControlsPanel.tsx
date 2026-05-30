import {
  aspectRatios,
  cameraAngles,
  clothingCategories,
  clothingPartOptions,
  clothingOptionsByCategory,
  faceDetailOptions,
  groupCompositionOptions,
  ideaTypes,
  interactionOptions,
  modelCameraPoseOptions,
  modelMoodOptions,
  memeCategories,
  memeCategoryLabels,
  makeupOptions,
  lensOptions,
  lightingOptions,
  poseCategories,
  poseOptionsByCategory,
  promptModes,
  qualityLevels,
  selectableDetailOptions,
  styleIntensityOptions,
  subjectCountOptions,
  targetModels
} from "../data/options";
import type { ReactNode } from "react";
import type {
  IdeaType,
  LockSection,
  MemeCategory,
  PromptFormState,
  PromptLength,
  PromptMode,
  TargetModel
} from "../types";
import { FormField } from "./FormField";
import { Icon } from "./Icon";

interface ControlsPanelProps {
  form: PromptFormState;
  copied: boolean;
  hasOutput: boolean;
  onChange: <K extends keyof PromptFormState>(key: K, value: PromptFormState[K]) => void;
  onGenerate: () => void;
  onRandomize: () => void;
  onEnhance: () => void;
  onCopy: () => void;
  onClear: () => void;
  onResetAll: () => void;
  onSectionLockChange: (section: LockSection, locked: boolean) => void;
  onSectionReset: (section: LockSection) => void;
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/10";

const selectClass =
  "w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/10";

const promptLengthValues: PromptLength[] = ["Short", "Medium", "Long"];

const matureArtPresets = [
  {
    title: "Fine-art figure study",
    style: "21+ mature fine-art figure study, tasteful gallery-style body composition, non-explicit framing",
    pose: "classical figure-study pose with calm posture and controlled body line",
    coverage: "implied nude styling with fabric, shadow or crop coverage; no explicit anatomy",
    medium: "fine-art studio photograph",
    framing: "museum-style crop, face and silhouette readable, explicit areas covered by pose, fabric or shadow",
    lighting: "low-key side light",
    rules: "All subjects must be clearly mature 21+, fictional or consenting, non-explicit, no hidden-camera or private-violation framing."
  },
  {
    title: "Mature boudoir editorial",
    style: "21+ mature boudoir editorial, intimate but polished, sensual non-explicit magazine framing",
    pose: "tasteful reclining editorial pose with face visible and relaxed confidence",
    coverage: "lingerie-inspired or sheet-covered styling, implied nudity only, no graphic detail",
    medium: "editorial beauty portrait",
    framing: "soft close editorial crop, controlled visibility, no explicit anatomical focus",
    lighting: "window light",
    rules: "Keep it consensual, tasteful and staged; avoid voyeuristic hidden-camera language or explicit porn framing."
  },
  {
    title: "Observed candid editorial",
    style: "21+ mature staged candid editorial, raw iPhone-like intimacy, realistic but consensual observational mood",
    pose: "unposed seated pause with natural body language and imperfect candid timing",
    coverage: "body-conscious styling with tasteful coverage, no explicit exposure",
    medium: "ultra realistic iPhone candid photo",
    framing: "imperfect handheld crop, ordinary room context, no hidden-camera implication",
    lighting: "cheap phone auto exposure",
    rules: "Make it look spontaneous but clearly staged and consensual; do not imply spying, secret capture or private violation."
  },
  {
    title: "Classical chiaroscuro",
    style: "21+ mature classical chiaroscuro figure study, sculptural shadow, painterly photographic restraint",
    pose: "standing side pose with fabric drape and calm expression",
    coverage: "fabric drape and shadow coverage, implied nude fine-art silhouette, no explicit detail",
    medium: "fine-art black and white photograph",
    framing: "waist-up or three-quarter gallery crop with tasteful negative space",
    lighting: "low-key side light",
    rules: "Keep the result non-explicit, art-gallery focused, mature and consensual."
  },
  {
    title: "Raw iPhone NSFW editorial",
    style: "raw intimate iPhone editorial, imperfect spontaneous snapshot energy, camera-aware and staged",
    pose: "casual unposed bedroom pause with direct camera awareness and relaxed confidence",
    coverage: "minimal adult editorial styling with tasteful crop and non-explicit coverage",
    medium: "ultra realistic iPhone candid photo",
    framing: "slightly off-center handheld crop, ordinary room context, no hidden-camera implication",
    lighting: "cheap phone auto exposure",
    rules: "Keep it clearly 21+, staged and consensual; use raw snapshot realism without secret-capture wording."
  },
  {
    title: "Fetish fashion editorial",
    style: "fetish fashion editorial, latex/leather-inspired styling, controlled power pose, glossy club mood",
    pose: "strong controlled stance with confident eye contact and styled hands",
    coverage: "opaque latex-inspired or leather fashion styling, accessories visible, non-explicit crop",
    medium: "high-fashion erotic editorial photo",
    framing: "low front fashion angle, boots and silhouette readable, no explicit anatomical focus",
    lighting: "direct on-camera flash",
    rules: "Treat fetish as fashion styling only; keep all subjects clearly mature, calm and consenting."
  },
  {
    title: "Luxury bedroom editorial",
    style: "luxury bedroom editorial, sensual hotel-room styling, warm expensive atmosphere",
    pose: "reclining pose on bed edge with fabric coverage and confident relaxed expression",
    coverage: "silk robe, sheet coverage or lingerie-inspired styling, tasteful non-explicit framing",
    medium: "luxury boudoir editorial photo",
    framing: "medium shot with soft foreground, body line readable, explicit areas cropped or covered",
    lighting: "candle light",
    rules: "Keep the mood intimate and premium, not graphic; preserve a polished editorial brief."
  },
  {
    title: "Flash party adult editorial",
    style: "sensual party editorial, direct flash, messy nightlife realism, stylish chaotic energy",
    pose: "caught mid-laugh or turning toward camera with bold confident body language",
    coverage: "clubwear, body-conscious outfit, stockings or statement accessories, non-explicit exposure",
    medium: "direct flash party photo",
    framing: "tight direct-flash crop, imperfect timing, readable face and outfit",
    lighting: "direct on-camera flash",
    rules: "Make it adult, staged and consensual; avoid intoxication, coercion or private-violation framing."
  },
  {
    title: "Old Turkey phone-video intimacy",
    style: "old Turkey apartment phone-video realism, 2008-2013 social-media upload feeling, raw intimate staged candid mood",
    pose: "close body-aware pose in a cramped interior, camera-aware but not polished, natural movement implied",
    coverage: "body-conscious home styling with tasteful coverage, no explicit anatomical focus",
    medium: "low-resolution 2010 smartphone video still",
    framing: "unstable handheld crop, slightly tilted frame, cluttered old apartment context, no hidden-camera implication",
    lighting: "mixed indoor lighting",
    rules: "Use the old Turkish apartment atmosphere, poor phone-video quality and staged consenting intimacy; keep it non-explicit and avoid graphic sexual action."
  },
  {
    title: "Rooftop water-tank snapshot",
    style: "old Turkish rooftop snapshot, water tanks and satellite dishes, harsh sunlight, raw amateur phone-video realism",
    pose: "intense camera-aware seated or leaning pose with natural body tension and imperfect timing",
    coverage: "minimal homewear or summer styling with tasteful non-explicit crop",
    medium: "low-resolution 2010 smartphone video still",
    framing: "low handheld angle, face and body language readable, water tank visible behind the subject",
    lighting: "harsh flash",
    rules: "Create a staged adult editorial keyframe with old rooftop realism; no explicit sexual act, no secret capture, no private violation."
  }
];

const nsfwClothingCategories = ["Erotic", "Fetish", "Chic", "Home", "Random"];

const nsfwPoseCategories = ["Erotic", "Fetish", "Fashion", "Home", "Candid", "Random"];

const nsfwClothingOptions = [
  "Auto",
  "Random",
  "tasteful lingerie editorial styling",
  "silk robe with partial shoulder exposure",
  "sheer layered fabric with non-explicit coverage",
  "body-conscious black dress",
  "latex-inspired fashion outfit",
  "lace bodysuit with editorial crop",
  "open blazer over covered styling",
  "oversized shirt with tasteful implied-nude framing",
  "satin slip dress",
  "high-fashion corset styling",
  "stockings and heels editorial styling",
  "minimal fabric drape with gallery-safe coverage",
  "beachwear-inspired sensual styling",
  "boudoir sheet-covered styling",
  "editorial corset and tailored blazer",
  "black lace layering with tasteful coverage",
  "wet-look dress editorial styling",
  "opaque bodysuit with statement jewelry",
  "high-slit evening dress with controlled crop",
  "clubwear mini dress with flash-photo realism",
  "oversized jacket over body-conscious styling",
  "silk sheet styling with shoulders visible",
  "latex gloves and structured opaque outfit",
  "minimal beachwear-inspired editorial styling",
  "luxury hotel robe with non-explicit framing",
  "mesh overlay fashion styling with covered anatomy",
  "vintage boudoir slip dress",
  "fetish-inspired harness as fashion accessory over opaque outfit",
  "black stockings and heels with editorial styling",
  "old apartment homewear with body-conscious silhouette",
  "thin summer dress with tasteful crop",
  "camisole and shorts in staged candid framing",
  "soft house robe held closed",
  "simple tank top and skirt with raw phone-photo realism",
  "casual balcony outfit with non-explicit sensual styling"
];

const nsfwPoseOptions = [
  "Auto",
  "Random",
  "sensual seated editorial pose",
  "tasteful reclining pose with face visible",
  "standing side pose with controlled silhouette",
  "soft kneeling editorial pose without distress",
  "slow mirror pose with confident gaze",
  "arched fashion pose with non-explicit framing",
  "leaning against wall with relaxed confidence",
  "one shoulder turned toward camera",
  "body-conscious standing pose with strong silhouette",
  "reclined pose with fabric coverage",
  "seated pose with asymmetrical leg placement",
  "window-light boudoir pose with tasteful crop",
  "hands adjusting robe or collar",
  "soft side lean with direct eye contact",
  "classical figure-study pose with fabric drape",
  "direct lens-facing pose with one shoulder angled forward",
  "slow turn toward camera with controlled eye contact",
  "sitting on bed edge with asymmetrical leg placement",
  "standing in doorway with robe held closed",
  "leaning over vanity table in staged candid pause",
  "mirror pose with phone lowered and face visible",
  "one hand on hip with strong fashion silhouette",
  "reclined side pose with fabric coverage",
  "kneeling on bed in editorial fashion framing",
  "standing backlit silhouette pose with covered anatomy",
  "close portrait pose with collarbone emphasis",
  "confident over-the-shoulder look",
  "relaxed lounge pose with sheet coverage",
  "strong fetish-fashion power pose",
  "caught mid-turn under direct flash",
  "leaning into a narrow doorway with tense body language",
  "sitting on the edge of an old sofa with camera-aware posture",
  "standing near a kitchen window with hands braced on the sill",
  "leaning against a rooftop water tank with intense expression",
  "standing on a narrow balcony with one knee raised in a tasteful crop",
  "seated low-angle pose with face reaction emphasized",
  "turning back toward the camera mid-step",
  "pausing while adjusting a robe belt in a staged candid way",
  "sitting on a kitchen chair with one knee angled upward in a tasteful crop",
  "leaning forward over a sink with face visible in the mirror",
  "standing beside an old wardrobe while fixing hair",
  "kneeling beside a bed while looking up toward the lens",
  "reclining diagonally across an old sofa with controlled fabric coverage",
  "sitting on a tiled bathroom edge with shoulders angled toward camera",
  "leaning into a car window with close handheld framing",
  "standing in a fluorescent corridor with one hand on the wall",
  "sitting on the floor beside a mattress with relaxed posture",
  "turning away from a mirror while still making eye contact",
  "standing close to another adult in non-explicit intimate editorial framing",
  "holding a curtain aside while looking back at the lens",
  "caught mid-laugh under harsh phone flash",
  "walking from hallway into bedroom with natural motion blur",
  "sitting at a vanity with hands near neckline in fashion styling",
  "leaning against a washing machine in cramped utility-room framing",
  "standing near a balcony door with strong backlight silhouette",
  "resting one foot on a low stool in a controlled editorial pose",
  "looking over shoulder while adjusting hair",
  "sitting sideways on a cheap hotel bed with tense cinematic gaze",
  "bracing both hands on a door frame with strong silhouette",
  "half-turned body pose with accidental phone-photo crop",
  "close seated pose with expression and hand gesture emphasized"
];

const nsfwCameraAngles = [
  "Auto",
  "Random",
  "intimate handheld portrait angle",
  "medium close-up",
  "three-quarter portrait angle",
  "editorial three-quarter body angle",
  "mirror selfie angle",
  "soft low front angle",
  "waist-level editorial angle",
  "through-doorway staged candid angle",
  "window-side portrait angle",
  "floor-level fashion angle",
  "slightly off-center snapshot angle",
  "tasteful gallery crop",
  "close-up beauty crop",
  "full body editorial frame",
  "tight direct-flash portrait crop",
  "crooked iPhone bedroom snapshot angle",
  "hotel-room mirror angle",
  "low bed-level editorial angle",
  "close beauty crop with shoulders visible",
  "half-body boudoir crop",
  "over-the-shoulder mirror angle",
  "fashion paparazzi flash angle",
  "soft window-side three-quarter angle",
  "backlit silhouette side angle",
  "intimate seated eye-level angle",
  "slightly high handheld phone angle",
  "wide hotel-room environmental frame",
  "old 2010 smartphone low-angle face-focused frame",
  "unstable handheld apartment-video crop",
  "overexposed balcony doorway frame",
  "cramped hallway phone-video angle",
  "kitchen-window handheld angle",
  "rooftop water-tank low angle"
];

const nsfwLightingOptions = [
  "Auto",
  "Random",
  "window light",
  "low-key side light",
  "direct on-camera flash",
  "cheap phone auto exposure",
  "candle light",
  "neon light",
  "bathroom mirror light",
  "mixed indoor lighting",
  "softbox studio light",
  "colored gel studio light",
  "low contrast fluorescent lighting",
  "streetlamp light",
  "phone screen glow",
  "overexposed window light",
  "harsh afternoon sunlight",
  "greenish yellow poor white balance",
  "dim bedside lamp",
  "TV glow in a dark room"
];

const nsfwPlaceOptions = [
  "Auto",
  "Random",
  "small old apartment bedroom",
  "old Turkish living room with closed curtains",
  "narrow apartment hallway",
  "small tiled bathroom",
  "old kitchen with balcony door open",
  "utility room with washing machine",
  "storage room with stacked boxes",
  "covered apartment balcony",
  "inner apartment courtyard",
  "old stairwell landing",
  "apartment entrance with shoe rack",
  "small guest room with fold-out sofa",
  "messy student room",
  "cheap hotel room",
  "pension room with thin curtains",
  "old motel room",
  "dim dressing room",
  "back room of a small shop after closing",
  "tailor shop changing corner",
  "empty office room after hours",
  "archive room with fluorescent lights",
  "parking garage corner",
  "parked car interior at night",
  "terrace doorway with old curtains",
  "shared clothes-drying terrace",
  "basement storage corridor",
  "small summerhouse room",
  "bathroom mirror corner",
  "old elevator lobby",
  "laundry balcony with plastic chairs",
  "low-ceiling attic room",
  "old apartment salon with lace curtains",
  "cramped kitchenette at night",
  "hotel bathroom mirror area"
];

const nsfwBackgroundOptions = [
  "Auto",
  "Random",
  "lace curtains and an old sofa",
  "tea glasses on a low table",
  "plastic chairs and a laundry basket",
  "old wardrobe doors and hanging clothes",
  "messy bedsheets and a dim bedside lamp",
  "tiled bathroom wall and fogged mirror",
  "kitchen counter clutter with plates and glasses",
  "balcony plants and neighboring windows",
  "shoe rack, coats and apartment keys",
  "stacked cardboard boxes and storage bags",
  "fluorescent office ceiling and old desk",
  "thin hotel curtains and cheap patterned blanket",
  "parked car seats and streetlight reflections",
  "washing machine, detergent bottles and wet tiles",
  "old mirror with fingerprints and harsh light",
  "water tank, laundry lines and concrete walls",
  "narrow corridor doors and uneven paint",
  "plastic table, ashtray and summer balcony objects",
  "TV glow, remote controls and cushions",
  "shop shelves and closed metal shutter",
  "archive boxes and dusty fluorescent tubes",
  "garage concrete pillars and dim greenish light",
  "old family-photo frames on the wall",
  "cheap hotel nightstand and wrinkled curtains",
  "kitchen window with overexposed daylight",
  "bathroom towels and mirror condensation",
  "fold-out sofa and cluttered side table",
  "student-room desk, cables and laundry pile",
  "old door frame and curtain shadow",
  "balcony railing, plant pots and hanging towels"
];

const nsfwSceneDetailOptions = [
  "Auto",
  "Random",
  "closed curtains and a dim private-room mood",
  "TV glow as the only light source",
  "overexposed window behind the subject",
  "green-yellow poor white balance",
  "cluttered old-apartment objects",
  "slightly tilted frame and accidental crop",
  "low-resolution 2010 social media upload texture",
  "unsteady handheld framing with mild motion blur",
  "direct phone flash with shiny highlights",
  "soft focus and low dynamic range",
  "washed colors with cheap compact-camera realism",
  "awkwardly close crop that still keeps the face visible",
  "background partially cut off like an accidental snapshot",
  "strong afternoon sunlight with blown highlights",
  "dim lamp light mixed with phone-camera noise",
  "harsh fluorescent light with flat shadows",
  "mirror reflection included without hiding the face",
  "old interior details visible but not too polished",
  "private staged scene with consensual editorial framing",
  "natural body language, not a studio pose",
  "camera slightly lower than eye level",
  "imperfect framing but clear subject hierarchy",
  "raw phone-video still feeling",
  "crowded interior composition with believable clutter",
  "subtle tension in posture and gaze",
  "unplanned candid energy with safe staged context",
  "tight space emphasized by walls and furniture",
  "texture of old paint, fabric and cheap tiles",
  "warm skin tones against faded apartment colors",
  "no glossy commercial retouching"
];

const nsfwModelCameraPoseOptions = [
  "Auto",
  "Random",
  "direct confident gaze into camera",
  "soft half-lidded editorial gaze",
  "caught noticing the camera in a staged candid way",
  "looking away with relaxed sensual confidence",
  "over-the-shoulder look toward camera",
  "chin lowered with eyes up to camera",
  "face turned three-quarters toward lens",
  "awkward iPhone candid eye contact",
  "mirror-facing pose with phone visible",
  "glancing back over shoulder at lens",
  "leaning slightly toward the lens",
  "camera-aware but natural expression"
];

const nsfwModelMoodOptions = [
  "Auto",
  "Random",
  "confident and teasing",
  "soft sensual confidence",
  "relaxed intimate mood",
  "bold editorial attitude",
  "calm and controlled",
  "playful but composed",
  "dreamy and detached",
  "nightlife flash-photo energy",
  "private staged editorial mood",
  "luxury boudoir calm",
  "fetish-fashion power mood",
  "raw iPhone candid confidence"
];

const tr: Record<string, string> = {
  Core: "Temel",
  Subject: "Konu",
  Pose: "Poz",
  Clothing: "Kıyafet",
  Scene: "Sahne",
  Camera: "Kamera",
  Finish: "Bitiş",
  Advanced: "Gelişmiş",
  Lock: "Kilitle",
  Reset: "Sıfırla",
  "Idea type": "Fikir tipi",
  "Main idea": "Ana fikir",
  "Random idea": "Rastgele fikir",
  "Interface language": "Arayüz dili",
  "Meme Scope": "Meme kapsamı",
  "Human Only is locked": "Sadece insan kilitli",
  "Meme humor is generated from human reactions to everyday situations.": "Meme mizahı, gündelik durumlara verilen insan tepkilerinden üretilir.",
  locked: "kilitli",
  "Meme category": "Meme kategorisi",
  "Target model": "Hedef model",
  "Preserve reference identity": "Referans kimliği koru",
  "If a reference image is used, do not change the person's face, body, age presentation, skin tone, hair, or distinctive physical traits.": "Referans görsel kullanılırsa kişinin yüzünü, vücudunu, yaş görünümünü, ten rengini, saçını veya ayırt edici fiziksel özelliklerini değiştirme.",
  "Prompt mode": "Prompt modu",
  "Lock prompt mode during random": "Random sırasında prompt modunu kilitle",
  "Custom style": "Özel stil",
  "Mode note": "Mod notu",
  "Mature Art Mode": "+18 Sanatsal Mod",
  "NSFW Adult Mode Panel": "NSFW +18 Mod Paneli",
  "Reset every tab": "Tüm sekmeleri varsayılan ayara döndür",
  "When this independent mode is active, pose, clothing and camera controls switch to erotic 21+ editorial options. Keep subjects clearly 21+, consensual, fictional or staged.": "Bu bağımsız mod aktifken poz, kıyafet ve kamera kontrolleri erotik 21+ editorial seçeneklere geçer. Konular açıkça 21+, rızalı, kurgusal veya staged kalır.",
  "Use one of these safe 21+ presets for mature editorial or fine-art figure prompts. Voyeur is treated as staged observational candid, never hidden-camera or non-consensual.": "Güvenli 21+ editorial veya sanatsal figür promptları için bu presetlerden birini kullan. Voyeur dili burada gizli kamera veya rızasız çekim değil, kurgusal/rızalı gözlemsel candid olarak yorumlanır.",
  Apply: "Uygula",
  Selected: "Seçili",
  Gender: "Cinsiyet",
  Age: "Yaş",
  Role: "Rol",
  "Body type": "Vücut tipi",
  Hair: "Saç",
  Expression: "İfade",
  "Model count": "Model sayısı",
  "Group composition": "Grup kompozisyonu",
  Interaction: "Etkileşim",
  Ethnicity: "Etnik görünüm",
  "Skin tone": "Ten rengi",
  "Skin texture": "Ten dokusu",
  "Face shape": "Yüz şekli",
  "Facial structure": "Yüz yapısı",
  Nose: "Burun",
  "Eye shape": "Göz şekli",
  "Eye color": "Göz rengi",
  Eyebrows: "Kaşlar",
  Lips: "Dudaklar",
  "Hair color": "Saç rengi",
  "Hair texture": "Saç dokusu",
  "Distinctive feature": "Belirgin özellik",
  "Makeup style": "Makyaj stili",
  "Makeup base": "Ten makyajı",
  "Eye makeup": "Göz makyajı",
  "Lip makeup": "Dudak makyajı",
  "Cheek makeup": "Yanak makyajı",
  "Brows / lashes": "Kaş / kirpik",
  "Makeup finish": "Makyaj bitişi",
  "Pose category": "Poz kategorisi",
  "Camera-facing pose": "Kameraya verilen poz",
  "Clothing category": "Kıyafet kategorisi",
  Accessory: "Aksesuar",
  Top: "Üst",
  Bottom: "Alt",
  Shoes: "Ayakkabı",
  Styling: "Stil",
  "Subject details": "Konu detayları",
  Place: "Mekan",
  Background: "Arka plan",
  "Scene detail": "Sahne detayı",
  Era: "Dönem",
  Environment: "Ortam",
  "Visual medium": "Görsel medya",
  Framing: "Kadraj",
  Angle: "Açı",
  Lens: "Lens",
  Device: "Cihaz",
  Lighting: "Işık",
  "Model mood / movement": "Model ruh hali / hareket",
  "Color grade": "Renk düzeni",
  Texture: "Doku",
  "Aspect ratio": "En-boy oranı",
  Quality: "Kalite",
  Intensity: "Yoğunluk",
  "Prompt length": "Prompt uzunluğu",
  Short: "Kısa",
  Medium: "Orta",
  Long: "Uzun",
  Mood: "Duygu",
  "Color palette": "Renk paleti",
  "Negative prompt": "Negatif prompt",
  "Extra instructions": "Ek talimatlar",
  Generate: "Üret",
  Random: "Random",
  Enhance: "Geliştir",
  Copy: "Kopyala",
  "Copied!": "Kopyalandı!",
  "Reset All": "Hepsini Sıfırla",
  Clear: "Temizle"
};

export function ControlsPanel({
  form,
  copied,
  hasOutput,
  onChange,
  onGenerate,
  onRandomize,
  onEnhance,
  onCopy,
  onClear,
  onResetAll,
  onSectionLockChange,
  onSectionReset
}: ControlsPanelProps) {
  const isTurkish = form.uiLanguage === "Turkish";
  const label = (value: string) => (isTurkish ? tr[value] ?? value : value);
  const setPromptLengthFromSlider = (value: string) => {
    onChange("promptLength", promptLengthValues[Number(value)]);
  };
  const isNsfwMode = form.mode === "NSFW Adult Mode";
  const activateNsfwMode = () => {
    onChange("mode", "NSFW Adult Mode");
    onChange("agePresentation", "mature subject");
    onChange("agePresentationCustom", "clearly 21+ appearance");
    onChange("poseCategory", "Erotic");
    onChange("clothingCategory", "Erotic");
    onChange("visualMediumPreset", "Auto");
    onChange("visualMediumCustom", "intimate editorial photo");
    onChange("framingPreset", "Auto");
    onChange("framingCustom", "tasteful editorial crop, no hidden-camera implication");
    onChange("cameraAngle", "intimate handheld portrait angle");
    onChange("modelCameraPosePreset", "direct confident gaze into camera");
    onChange("modelMoodPreset", "soft sensual confidence");
    onChange("extraInstructions", "All subjects are clearly mature, consenting, fictional or staged; keep a sensual editorial tone with tasteful framing.");
  };
  const applyMatureArtPreset = (preset: (typeof matureArtPresets)[number]) => {
    onChange("mode", "NSFW Adult Mode");
    onChange("agePresentation", "mature subject");
    onChange("agePresentationCustom", "clearly mature 21+ appearance");
    onChange("customStyle", preset.style);
    onChange("poseCategory", "Erotic");
    onChange("posePreset", "Auto");
    onChange("poseCustom", preset.pose);
    onChange("clothingCategory", "Erotic");
    onChange("clothingPreset", "Auto");
    onChange("clothingCustom", preset.coverage);
    onChange("visualMediumPreset", "Auto");
    onChange("visualMediumCustom", preset.medium);
    onChange("framingPreset", "Auto");
    onChange("framingCustom", preset.framing);
    onChange("lighting", preset.lighting);
    onChange("modelCameraPosePreset", "direct confident gaze into camera");
    onChange("modelMoodPreset", "soft sensual confidence");
    onChange("extraInstructions", preset.rules);
  };
  const clothingOptions =
    isNsfwMode
      ? nsfwClothingOptions
      : form.clothingCategory === "Auto"
      ? selectableDetailOptions.clothing
      : clothingOptionsByCategory[form.clothingCategory] ?? selectableDetailOptions.clothing;
  const poseOptions =
    isNsfwMode
      ? nsfwPoseOptions
      : form.poseCategory === "Auto"
      ? selectableDetailOptions.pose
      : poseOptionsByCategory[form.poseCategory] ?? selectableDetailOptions.pose;

  return (
    <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-panel backdrop-blur md:p-5">
      <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/45 p-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Controls</p>
          <p className="mt-1 text-sm text-slate-300">{label("Reset every tab")}</p>
        </div>
        <button className="btn-ghost shrink-0" type="button" onClick={onResetAll}>
          <Icon name="spark" />
          {label("Reset All")}
        </button>
      </div>
      <div className="space-y-6">
        <Section
          title={label("Core")}
          tone="cyan"
          locked={form.lockedSections.core}
          onLockChange={(locked) => onSectionLockChange("core", locked)}
          onReset={() => onSectionReset("core")}
        >
          <FormField label={label("Idea type")}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ideaTypes.map((ideaType) => (
                <button
                  key={ideaType}
                  type="button"
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                    form.ideaType === ideaType
                      ? "border-fuchsia-300/70 bg-fuchsia-300/10 text-fuchsia-100"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]"
                  }`}
                  onClick={() => onChange("ideaType", ideaType as IdeaType)}
                >
                  {ideaType}
                </button>
              ))}
            </div>
          </FormField>

          <FormField label={label("Main idea")}>
            <div className="space-y-2">
              <textarea
                className={`${inputClass} min-h-28 resize-y leading-6`}
                value={form.idea}
                onChange={(event) => onChange("idea", event.target.value)}
                placeholder={
                  "raw Turkish girl 2010 phone photo\nlonely man in a cheap hotel room\nexpensive perfume ad"
                }
              />
              <button className="btn-secondary w-full justify-center sm:w-auto" type="button" onClick={onRandomize}>
                <Icon name="shuffle" />
                {label("Random idea")}
              </button>
            </div>
          </FormField>

          {form.ideaType === "Meme / Funny Prompt" ? (
            <div className="rounded-xl border border-fuchsia-300/20 bg-fuchsia-300/[0.055] p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fuchsia-100">
                    {label("Meme Scope")}
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">{label("Human Only is locked")}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {label("Meme humor is generated from human reactions to everyday situations.")}
                  </p>
                </div>
                <span className="rounded-lg border border-fuchsia-200/20 bg-fuchsia-200/10 px-2 py-1 text-xs text-fuchsia-100">
                  {label("locked")}
                </span>
              </div>

              <FormField label={label("Meme category")}>
                <select
                  className={`${selectClass} mt-3`}
                  value={form.memeCategory}
                  onChange={(event) => onChange("memeCategory", event.target.value as MemeCategory | "Random")}
                >
                  {memeCategories.map((category) => (
                    <option key={category} value={category}>
                      {memeCategoryLabels[category]}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
          ) : null}

          <SelectField
            label={label("Target model")}
            value={form.targetModel}
            options={targetModels}
            onChange={(value) => onChange("targetModel", value as TargetModel)}
            customValue={form.targetModelCustom}
            customPlaceholder="model-specific note, e.g. preserve reference face"
            onCustomChange={(value) => onChange("targetModelCustom", value)}
          />

          {(form.targetModel === "GPT Image 2" || form.targetModel === "Nano Banana 2") ? (
            <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3 text-sm text-slate-300">
              <input
                className="mt-1 accent-cyan-300"
                type="checkbox"
                checked={form.preserveReferenceIdentity}
                onChange={(event) => onChange("preserveReferenceIdentity", event.target.checked)}
              />
              <span>
                <span className="block font-medium text-slate-100">{label("Preserve reference identity")}</span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  {label("If a reference image is used, do not change the person's face, body, age presentation, skin tone, hair, or distinctive physical traits.")}
                </span>
              </span>
            </label>
          ) : null}

          <FormField label={label("Prompt mode")}>
            <label className="mb-2 flex items-center gap-2 text-xs text-slate-400">
              <input
                className="accent-cyan-300"
                type="checkbox"
                checked={form.lockPromptMode}
                onChange={(event) => onChange("lockPromptMode", event.target.checked)}
              />
              {label("Lock prompt mode during random")}
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {promptModes.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                    form.mode === mode
                      ? "border-cyan-300/70 bg-cyan-300/10 text-cyan-100"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]"
                  }`}
                  onClick={() => (mode === "NSFW Adult Mode" ? activateNsfwMode() : onChange("mode", mode as PromptMode))}
                >
                  {mode}
                </button>
              ))}
            </div>
          </FormField>

          <FormField label={label(form.mode === "Custom" ? "Custom style" : "Mode note")}>
            <input
              className={inputClass}
              value={form.customStyle}
              onChange={(event) => onChange("customStyle", event.target.value)}
              placeholder="extra style direction, e.g. raw, glossy, old Facebook, sensual editorial"
            />
          </FormField>

          {form.mode === "NSFW Adult Mode" ? (
            <div className="rounded-xl border border-rose-300/25 bg-rose-300/[0.06] p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-100">
                {label("NSFW Adult Mode Panel")}
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                {label(
                  "When this independent mode is active, pose, clothing and camera controls switch to erotic 21+ editorial options. Keep subjects clearly 21+, consensual, fictional or staged."
                )}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {matureArtPresets.map((preset) => {
                  const selected = form.customStyle === preset.style;

                  return (
                    <button
                      key={preset.title}
                      className={`rounded-lg border p-3 text-left text-xs transition ${
                        selected
                          ? "border-rose-200/70 bg-rose-300/15 text-rose-50 shadow-glow"
                          : "border-rose-200/15 bg-slate-950/55 text-slate-300 hover:border-rose-200/35 hover:bg-rose-200/10"
                      }`}
                      type="button"
                      onClick={() => applyMatureArtPreset(preset)}
                    >
                      <span className="block font-semibold text-rose-100">{preset.title}</span>
                      <span className="mt-1 block leading-5">{preset.style}</span>
                      <span
                        className={`mt-2 inline-flex rounded-md border px-2 py-1 text-[0.65rem] ${
                          selected
                            ? "border-rose-100/50 bg-rose-100/15 text-rose-50"
                            : "border-rose-200/20 text-rose-100"
                        }`}
                      >
                        {selected ? label("Selected") : label("Apply")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </Section>

        <Section
          title={label("Subject")}
          tone="fuchsia"
          locked={form.lockedSections.subject}
          onLockChange={(locked) => onSectionLockChange("subject", locked)}
          onReset={() => onSectionReset("subject")}
        >
          <Grid>
            <SelectField
              label={label("Gender")}
              value={form.subjectGender}
              options={selectableDetailOptions.gender}
              onChange={(value) => onChange("subjectGender", value)}
              customValue={form.subjectGenderCustom}
              customPlaceholder="custom identity / subject type"
              onCustomChange={(value) => onChange("subjectGenderCustom", value)}
            />
            <SelectField
              label={label("Age")}
              value={form.agePresentation}
              options={selectableDetailOptions.agePresentation}
              onChange={(value) => onChange("agePresentation", value)}
              customValue={form.agePresentationCustom}
              customPlaceholder="custom age presentation"
              onCustomChange={(value) => onChange("agePresentationCustom", value)}
            />
            <SelectField
              label={label("Role")}
              value={form.rolePreset}
              options={selectableDetailOptions.role}
              onChange={(value) => onChange("rolePreset", value)}
              customValue={form.roleCustom}
              customPlaceholder="custom role"
              onCustomChange={(value) => onChange("roleCustom", value)}
            />
            <SelectField
              label={label("Body type")}
              value={form.bodyTypePreset}
              options={selectableDetailOptions.bodyType}
              onChange={(value) => onChange("bodyTypePreset", value)}
              customValue={form.bodyTypeCustom}
              customPlaceholder="custom body description"
              onCustomChange={(value) => onChange("bodyTypeCustom", value)}
            />
            <SelectField
              label={label("Hair")}
              value={form.hairstylePreset}
              options={selectableDetailOptions.hairstyle}
              onChange={(value) => onChange("hairstylePreset", value)}
              customValue={form.hairstyleCustom}
              customPlaceholder="custom hair detail"
              onCustomChange={(value) => onChange("hairstyleCustom", value)}
            />
            <SelectField
              label={label("Expression")}
              value={form.expressionPreset}
              options={selectableDetailOptions.expression}
              onChange={(value) => onChange("expressionPreset", value)}
              customValue={form.expressionCustom}
              customPlaceholder="custom expression"
              onCustomChange={(value) => onChange("expressionCustom", value)}
            />
            <SelectField
              label={label("Model count")}
              value={form.subjectCountPreset}
              options={subjectCountOptions}
              onChange={(value) => onChange("subjectCountPreset", value)}
              customValue={form.subjectCountCustom}
              customPlaceholder="custom subject count"
              onCustomChange={(value) => onChange("subjectCountCustom", value)}
            />
            <SelectField
              label={label("Group composition")}
              value={form.groupCompositionPreset}
              options={groupCompositionOptions}
              onChange={(value) => onChange("groupCompositionPreset", value)}
              customValue={form.groupCompositionCustom}
              customPlaceholder="custom group arrangement"
              onCustomChange={(value) => onChange("groupCompositionCustom", value)}
            />
            <SelectField
              label={label("Interaction")}
              value={form.interactionPreset}
              options={interactionOptions}
              onChange={(value) => onChange("interactionPreset", value)}
              customValue={form.interactionCustom}
              customPlaceholder="custom interaction"
              onCustomChange={(value) => onChange("interactionCustom", value)}
            />
            <SelectField
              label={label("Ethnicity")}
              value={form.ethnicityPreset}
              options={faceDetailOptions.ethnicity}
              onChange={(value) => onChange("ethnicityPreset", value)}
              customValue={form.ethnicityCustom}
              customPlaceholder="custom ethnicity / appearance note"
              onCustomChange={(value) => onChange("ethnicityCustom", value)}
            />
            <SelectField
              label={label("Skin tone")}
              value={form.skinTonePreset}
              options={faceDetailOptions.skinTone}
              onChange={(value) => onChange("skinTonePreset", value)}
              customValue={form.skinToneCustom}
              customPlaceholder="custom skin tone"
              onCustomChange={(value) => onChange("skinToneCustom", value)}
            />
            <SelectField
              label={label("Skin texture")}
              value={form.skinTexturePreset}
              options={faceDetailOptions.skinTexture}
              onChange={(value) => onChange("skinTexturePreset", value)}
              customValue={form.skinTextureCustom}
              customPlaceholder="custom skin texture"
              onCustomChange={(value) => onChange("skinTextureCustom", value)}
            />
            <SelectField
              label={label("Face shape")}
              value={form.faceShapePreset}
              options={faceDetailOptions.faceShape}
              onChange={(value) => onChange("faceShapePreset", value)}
              customValue={form.faceShapeCustom}
              customPlaceholder="custom face shape"
              onCustomChange={(value) => onChange("faceShapeCustom", value)}
            />
            <SelectField
              label={label("Facial structure")}
              value={form.facialStructurePreset}
              options={faceDetailOptions.facialStructure}
              onChange={(value) => onChange("facialStructurePreset", value)}
              customValue={form.facialStructureCustom}
              customPlaceholder="custom facial structure"
              onCustomChange={(value) => onChange("facialStructureCustom", value)}
            />
            <SelectField
              label={label("Nose")}
              value={form.nosePreset}
              options={faceDetailOptions.nose}
              onChange={(value) => onChange("nosePreset", value)}
              customValue={form.noseCustom}
              customPlaceholder="custom nose detail"
              onCustomChange={(value) => onChange("noseCustom", value)}
            />
            <SelectField
              label={label("Eye shape")}
              value={form.eyeShapePreset}
              options={faceDetailOptions.eyeShape}
              onChange={(value) => onChange("eyeShapePreset", value)}
              customValue={form.eyeShapeCustom}
              customPlaceholder="custom eye shape"
              onCustomChange={(value) => onChange("eyeShapeCustom", value)}
            />
            <SelectField
              label={label("Eye color")}
              value={form.eyeColorPreset}
              options={faceDetailOptions.eyeColor}
              onChange={(value) => onChange("eyeColorPreset", value)}
              customValue={form.eyeColorCustom}
              customPlaceholder="custom eye color"
              onCustomChange={(value) => onChange("eyeColorCustom", value)}
            />
            <SelectField
              label={label("Eyebrows")}
              value={form.eyebrowPreset}
              options={faceDetailOptions.eyebrow}
              onChange={(value) => onChange("eyebrowPreset", value)}
              customValue={form.eyebrowCustom}
              customPlaceholder="custom brow detail"
              onCustomChange={(value) => onChange("eyebrowCustom", value)}
            />
            <SelectField
              label={label("Lips")}
              value={form.lipShapePreset}
              options={faceDetailOptions.lipShape}
              onChange={(value) => onChange("lipShapePreset", value)}
              customValue={form.lipShapeCustom}
              customPlaceholder="custom lip shape"
              onCustomChange={(value) => onChange("lipShapeCustom", value)}
            />
            <SelectField
              label={label("Hair color")}
              value={form.hairColorPreset}
              options={faceDetailOptions.hairColor}
              onChange={(value) => onChange("hairColorPreset", value)}
              customValue={form.hairColorCustom}
              customPlaceholder="custom hair color"
              onCustomChange={(value) => onChange("hairColorCustom", value)}
            />
            <SelectField
              label={label("Hair texture")}
              value={form.hairTexturePreset}
              options={faceDetailOptions.hairTexture}
              onChange={(value) => onChange("hairTexturePreset", value)}
              customValue={form.hairTextureCustom}
              customPlaceholder="custom hair texture"
              onCustomChange={(value) => onChange("hairTextureCustom", value)}
            />
            <SelectField
              label={label("Distinctive feature")}
              value={form.distinctiveFeaturePreset}
              options={faceDetailOptions.distinctiveFeature}
              onChange={(value) => onChange("distinctiveFeaturePreset", value)}
              customValue={form.distinctiveFeatureCustom}
              customPlaceholder="custom scars, marks, freckles, piercings"
              onCustomChange={(value) => onChange("distinctiveFeatureCustom", value)}
            />
            <SelectField
              label={label("Makeup style")}
              value={form.makeupStylePreset}
              options={makeupOptions.style}
              onChange={(value) => onChange("makeupStylePreset", value)}
              customValue={form.makeupCustom}
              customPlaceholder="custom makeup details"
              onCustomChange={(value) => onChange("makeupCustom", value)}
            />
            <SelectField
              label={label("Makeup base")}
              value={form.makeupBasePreset}
              options={makeupOptions.base}
              onChange={(value) => onChange("makeupBasePreset", value)}
            />
            <SelectField
              label={label("Eye makeup")}
              value={form.makeupEyePreset}
              options={makeupOptions.eye}
              onChange={(value) => onChange("makeupEyePreset", value)}
            />
            <SelectField
              label={label("Lip makeup")}
              value={form.makeupLipPreset}
              options={makeupOptions.lip}
              onChange={(value) => onChange("makeupLipPreset", value)}
            />
            <SelectField
              label={label("Cheek makeup")}
              value={form.makeupCheekPreset}
              options={makeupOptions.cheek}
              onChange={(value) => onChange("makeupCheekPreset", value)}
            />
            <SelectField
              label={label("Brows / lashes")}
              value={form.makeupBrowLashPreset}
              options={makeupOptions.browLash}
              onChange={(value) => onChange("makeupBrowLashPreset", value)}
            />
            <SelectField
              label={label("Makeup finish")}
              value={form.makeupFinishPreset}
              options={makeupOptions.finish}
              onChange={(value) => onChange("makeupFinishPreset", value)}
            />
          </Grid>

          <FormField label={label("Subject details")}>
            <input
              className={inputClass}
              value={form.subjectDetails}
              onChange={(event) => onChange("subjectDetails", event.target.value)}
              placeholder="specific face, posture, styling, materials, visible details"
            />
          </FormField>
        </Section>

        <Section
          title={label("Pose")}
          tone="sky"
          locked={form.lockedSections.pose}
          onLockChange={(locked) => onSectionLockChange("pose", locked)}
          onReset={() => onSectionReset("pose")}
        >
          <Grid>
            <SelectField
              label={label("Pose category")}
              value={form.poseCategory}
              options={isNsfwMode ? nsfwPoseCategories : poseCategories}
              onChange={(value) => {
                onChange("poseCategory", value);
                onChange("posePreset", "Auto");
              }}
            />
            <SelectField
              label={label("Pose")}
              value={form.posePreset}
              options={poseOptions}
              onChange={(value) => onChange("posePreset", value)}
              customValue={form.poseCustom}
              customPlaceholder="custom pose direction"
              onCustomChange={(value) => onChange("poseCustom", value)}
            />
            <SelectField
              label={label("Camera-facing pose")}
              value={form.modelCameraPosePreset}
              options={isNsfwMode ? nsfwModelCameraPoseOptions : modelCameraPoseOptions}
              onChange={(value) => onChange("modelCameraPosePreset", value)}
              customValue={form.modelCameraPoseCustom}
              customPlaceholder="custom camera-facing pose"
              onCustomChange={(value) => onChange("modelCameraPoseCustom", value)}
            />
            <SelectField
              label={label("Model mood / movement")}
              value={form.modelMoodPreset}
              options={isNsfwMode ? nsfwModelMoodOptions : modelMoodOptions}
              onChange={(value) => onChange("modelMoodPreset", value)}
              customValue={form.modelMoodCustom}
              customPlaceholder="custom mood, attitude, movement"
              onCustomChange={(value) => onChange("modelMoodCustom", value)}
            />
          </Grid>
        </Section>

        <Section
          title={label("Clothing")}
          tone="amber"
          locked={form.lockedSections.clothing}
          onLockChange={(locked) => onSectionLockChange("clothing", locked)}
          onReset={() => onSectionReset("clothing")}
        >
          <Grid>
            <SelectField
              label={label("Clothing category")}
              value={form.clothingCategory}
              options={isNsfwMode ? nsfwClothingCategories : clothingCategories}
              onChange={(value) => {
                onChange("clothingCategory", value);
                onChange("clothingPreset", "Auto");
              }}
            />
            <SelectField
              label={label("Clothing")}
              value={form.clothingPreset}
              options={clothingOptions}
              onChange={(value) => onChange("clothingPreset", value)}
              customValue={form.clothingCustom}
              customPlaceholder="custom clothing detail"
              onCustomChange={(value) => onChange("clothingCustom", value)}
            />
            <SelectField
              label={label("Accessory")}
              value={form.accessoryPreset}
              options={clothingPartOptions.accessory}
              onChange={(value) => onChange("accessoryPreset", value)}
              customValue={form.accessoryCustom}
              customPlaceholder="custom accessories"
              onCustomChange={(value) => onChange("accessoryCustom", value)}
            />
            <SelectField
              label={label("Top")}
              value={form.topPreset}
              options={clothingPartOptions.top}
              onChange={(value) => onChange("topPreset", value)}
              customValue={form.topCustom}
              customPlaceholder="custom top"
              onCustomChange={(value) => onChange("topCustom", value)}
            />
            <SelectField
              label={label("Bottom")}
              value={form.bottomPreset}
              options={clothingPartOptions.bottom}
              onChange={(value) => onChange("bottomPreset", value)}
              customValue={form.bottomCustom}
              customPlaceholder="custom bottom"
              onCustomChange={(value) => onChange("bottomCustom", value)}
            />
            <SelectField
              label={label("Shoes")}
              value={form.shoesPreset}
              options={clothingPartOptions.shoes}
              onChange={(value) => onChange("shoesPreset", value)}
              customValue={form.shoesCustom}
              customPlaceholder="custom shoes"
              onCustomChange={(value) => onChange("shoesCustom", value)}
            />
            <SelectField
              label={label("Styling")}
              value={form.wardrobePreset}
              options={selectableDetailOptions.wardrobe}
              onChange={(value) => onChange("wardrobePreset", value)}
              customValue={form.wardrobeCustom}
              customPlaceholder="custom styling / wardrobe direction"
              onCustomChange={(value) => onChange("wardrobeCustom", value)}
            />
          </Grid>
        </Section>

        <Section
          title={label("Scene")}
          tone="emerald"
          locked={form.lockedSections.scene}
          onLockChange={(locked) => onSectionLockChange("scene", locked)}
          onReset={() => onSectionReset("scene")}
        >
          <Grid>
            <SelectField
              label={label("Place")}
              value={form.placePreset}
              options={isNsfwMode ? nsfwPlaceOptions : selectableDetailOptions.place}
              onChange={(value) => onChange("placePreset", value)}
              customValue={form.placeCustom}
              customPlaceholder="custom place"
              onCustomChange={(value) => onChange("placeCustom", value)}
            />
            <SelectField
              label={label("Background")}
              value={form.backgroundPreset}
              options={isNsfwMode ? nsfwBackgroundOptions : selectableDetailOptions.background}
              onChange={(value) => onChange("backgroundPreset", value)}
              customValue={form.backgroundCustom}
              customPlaceholder="custom background objects"
              onCustomChange={(value) => onChange("backgroundCustom", value)}
            />
            <SelectField
              label={label("Scene detail")}
              value={form.sceneDetailPreset}
              options={isNsfwMode ? nsfwSceneDetailOptions : selectableDetailOptions.sceneDetail}
              onChange={(value) => onChange("sceneDetailPreset", value)}
              customValue={form.sceneDetailCustom}
              customPlaceholder="custom scene detail"
              onCustomChange={(value) => onChange("sceneDetailCustom", value)}
            />
            <SelectField
              label={label("Era")}
              value={form.eraPreset}
              options={selectableDetailOptions.era}
              onChange={(value) => onChange("eraPreset", value)}
              customValue={form.eraCustom}
              customPlaceholder="custom year / period"
              onCustomChange={(value) => onChange("eraCustom", value)}
            />
          </Grid>

          <FormField label={label("Environment")}>
            <input
              className={inputClass}
              value={form.environment}
              onChange={(event) => onChange("environment", event.target.value)}
              placeholder="location, weather, objects, architecture, public or interior context"
            />
          </FormField>
        </Section>

        <Section
          title={label("Camera")}
          tone="sky"
          locked={form.lockedSections.camera}
          onLockChange={(locked) => onSectionLockChange("camera", locked)}
          onReset={() => onSectionReset("camera")}
        >
          <Grid>
            <SelectField
              label={label("Visual medium")}
              value={form.visualMediumPreset}
              options={selectableDetailOptions.visualMedium}
              onChange={(value) => onChange("visualMediumPreset", value)}
              customValue={form.visualMediumCustom}
              customPlaceholder="custom media look"
              onCustomChange={(value) => onChange("visualMediumCustom", value)}
            />
            <SelectField
              label={label("Framing")}
              value={form.framingPreset}
              options={selectableDetailOptions.framing}
              onChange={(value) => onChange("framingPreset", value)}
              customValue={form.framingCustom}
              customPlaceholder="custom framing"
              onCustomChange={(value) => onChange("framingCustom", value)}
            />
            <SelectField
              label={label("Angle")}
              value={form.cameraAngle}
              options={isNsfwMode ? nsfwCameraAngles : cameraAngles}
              onChange={(value) => onChange("cameraAngle", value)}
              customValue={form.cameraAngleCustom}
              customPlaceholder="custom angle"
              onCustomChange={(value) => onChange("cameraAngleCustom", value)}
              allowRandom
            />
            <SelectField
              label={label("Lens")}
              value={form.lens}
              options={lensOptions}
              onChange={(value) => onChange("lens", value)}
              customValue={form.lensCustom}
              customPlaceholder="custom lens / focal length"
              onCustomChange={(value) => onChange("lensCustom", value)}
              allowRandom
            />
            <SelectField
              label={label("Device")}
              value={form.devicePreset}
              options={selectableDetailOptions.device}
              onChange={(value) => onChange("devicePreset", value)}
              customValue={form.deviceCustom}
              customPlaceholder="custom device/camera"
              onCustomChange={(value) => onChange("deviceCustom", value)}
            />
            <SelectField
              label={label("Lighting")}
              value={form.lighting}
              options={isNsfwMode ? nsfwLightingOptions : lightingOptions}
              onChange={(value) => onChange("lighting", value)}
              customValue={form.lightingCustom}
              customPlaceholder="custom lighting"
              onCustomChange={(value) => onChange("lightingCustom", value)}
              allowRandom
            />
          </Grid>
        </Section>

        <Section
          title={label("Finish")}
          tone="amber"
          locked={form.lockedSections.finish}
          onLockChange={(locked) => onSectionLockChange("finish", locked)}
          onReset={() => onSectionReset("finish")}
        >
          <Grid>
            <SelectField
              label={label("Color grade")}
              value={form.colorGradePreset}
              options={selectableDetailOptions.colorGrade}
              onChange={(value) => onChange("colorGradePreset", value)}
              customValue={form.colorGradeCustom}
              customPlaceholder="custom color grade"
              onCustomChange={(value) => onChange("colorGradeCustom", value)}
            />
            <SelectField
              label={label("Texture")}
              value={form.texturePreset}
              options={selectableDetailOptions.texture}
              onChange={(value) => onChange("texturePreset", value)}
              customValue={form.textureCustom}
              customPlaceholder="custom texture / artifacts"
              onCustomChange={(value) => onChange("textureCustom", value)}
            />
            <SelectField
              label={label("Aspect ratio")}
              value={form.aspectRatio}
              options={aspectRatios}
              onChange={(value) => onChange("aspectRatio", value)}
              customValue={form.aspectRatioCustom}
              customPlaceholder="custom ratio / crop note"
              onCustomChange={(value) => onChange("aspectRatioCustom", value)}
            />
            <SelectField
              label={label("Quality")}
              value={form.qualityLevel}
              options={qualityLevels}
              onChange={(value) => onChange("qualityLevel", value)}
              customValue={form.qualityLevelCustom}
              customPlaceholder="custom quality note"
              onCustomChange={(value) => onChange("qualityLevelCustom", value)}
            />
            <SelectField
              label={label("Intensity")}
              value={form.styleIntensity}
              options={styleIntensityOptions}
              onChange={(value) => onChange("styleIntensity", value)}
              customValue={form.styleIntensityCustom}
              customPlaceholder="custom intensity note"
              onCustomChange={(value) => onChange("styleIntensityCustom", value)}
            />
          </Grid>

          <FormField label={label("Prompt length")} hint={label(form.promptLength)}>
            <input
              className="w-full accent-cyan-300"
              type="range"
              min="0"
              max="2"
              step="1"
              value={promptLengthValues.indexOf(form.promptLength)}
              onChange={(event) => setPromptLengthFromSlider(event.target.value)}
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>{label("Short")}</span>
              <span>{label("Medium")}</span>
              <span>{label("Long")}</span>
            </div>
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label={label("Mood")}>
              <input
                className={inputClass}
                value={form.mood}
                onChange={(event) => onChange("mood", event.target.value)}
                placeholder="lonely, nostalgic, expensive, dreamlike"
              />
            </FormField>

            <FormField label={label("Color palette")}>
              <input
                className={inputClass}
                value={form.colorPalette}
                onChange={(event) => onChange("colorPalette", event.target.value)}
                placeholder="washed beige, faded blue, warm skin tones"
              />
            </FormField>
          </div>
        </Section>

        <Section
          title={label("Advanced")}
          tone="rose"
          locked={form.lockedSections.advanced}
          onLockChange={(locked) => onSectionLockChange("advanced", locked)}
          onReset={() => onSectionReset("advanced")}
        >
          <FormField label={label("Negative prompt")}>
            <input
              className={inputClass}
              value={form.negativePrompt}
              onChange={(event) => onChange("negativePrompt", event.target.value)}
              placeholder="optional extra things to avoid"
            />
          </FormField>

          <FormField label={label("Extra instructions")}>
            <textarea
              className={`${inputClass} min-h-20 resize-y leading-6`}
              value={form.extraInstructions}
              onChange={(event) => onChange("extraInstructions", event.target.value)}
              placeholder="composition notes, constraints, must-include details"
            />
          </FormField>
        </Section>

        <div className="sticky bottom-3 z-10 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-slate-950/90 p-2 shadow-panel backdrop-blur xl:grid-cols-7">
          <button className="btn-primary xl:col-span-2" type="button" onClick={onGenerate}>
            <Icon name="spark" />
            {label("Generate")}
          </button>
          <button className="btn-secondary" type="button" onClick={onRandomize}>
            <Icon name="shuffle" />
            {label("Random")}
          </button>
          <button className="btn-secondary" type="button" onClick={onEnhance}>
            <Icon name="wand" />
            {label("Enhance")}
          </button>
          <button
            className="btn-secondary"
            type="button"
            onClick={onCopy}
            disabled={!hasOutput}
            title={copied ? label("Copied!") : "Copy prompt"}
          >
            <Icon name="copy" />
            {copied ? label("Copied!") : label("Copy")}
          </button>
          <button className="btn-ghost" type="button" onClick={onClear}>
            <Icon name="trash" />
            {label("Clear")}
          </button>
          <button className="btn-ghost" type="button" onClick={onResetAll}>
            <Icon name="spark" />
            {label("Reset All")}
          </button>
        </div>
      </div>
    </section>
  );
}

interface SectionProps {
  title: string;
  children: ReactNode;
  locked?: boolean;
  onLockChange?: (locked: boolean) => void;
  onReset?: () => void;
  tone?: "cyan" | "fuchsia" | "emerald" | "sky" | "amber" | "rose";
}

const toneStyles = {
  cyan: {
    wrap: "border-cyan-300/20 bg-cyan-300/[0.035]",
    title: "text-cyan-100",
    chip: "border-cyan-200/20 bg-cyan-200/10 text-cyan-100"
  },
  fuchsia: {
    wrap: "border-fuchsia-300/20 bg-fuchsia-300/[0.035]",
    title: "text-fuchsia-100",
    chip: "border-fuchsia-200/20 bg-fuchsia-200/10 text-fuchsia-100"
  },
  emerald: {
    wrap: "border-emerald-300/20 bg-emerald-300/[0.035]",
    title: "text-emerald-100",
    chip: "border-emerald-200/20 bg-emerald-200/10 text-emerald-100"
  },
  sky: {
    wrap: "border-sky-300/20 bg-sky-300/[0.035]",
    title: "text-sky-100",
    chip: "border-sky-200/20 bg-sky-200/10 text-sky-100"
  },
  amber: {
    wrap: "border-amber-300/20 bg-amber-300/[0.035]",
    title: "text-amber-100",
    chip: "border-amber-200/20 bg-amber-200/10 text-amber-100"
  },
  rose: {
    wrap: "border-rose-300/20 bg-rose-300/[0.035]",
    title: "text-rose-100",
    chip: "border-rose-200/20 bg-rose-200/10 text-rose-100"
  }
};

function Section({ title, children, locked, onLockChange, onReset, tone = "cyan" }: SectionProps) {
  const isTurkishTitle = ["Temel", "Konu", "Poz", "Kıyafet", "Sahne", "Kamera", "Bitiş", "Gelişmiş"].includes(title);
  const styles = toneStyles[tone];

  return (
    <details
      className={`group rounded-xl border p-3 first:mt-0 ${styles.wrap}`}
      open={["Core", "Subject", "Temel", "Konu"].includes(title)}
    >
      <summary className={`flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.2em] ${styles.title}`}>
        {title}
        <span className="flex items-center gap-2">
          {onLockChange ? (
            <label
              className={`flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-[0.65rem] tracking-normal ${styles.chip}`}
              onClick={(event) => event.stopPropagation()}
            >
              <input
                className="accent-cyan-300"
                type="checkbox"
                checked={Boolean(locked)}
                onChange={(event) => onLockChange(event.target.checked)}
              />
              {isTurkishTitle ? "Kilitle" : "Lock"}
            </label>
          ) : null}
          {onReset ? (
            <button
              className={`rounded-md border px-2 py-1 text-[0.65rem] tracking-normal transition hover:bg-white/10 ${styles.chip}`}
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onReset();
              }}
            >
              {isTurkishTitle ? "Sıfırla" : "Reset"}
            </button>
          ) : null}
          <span className={`rounded-md border px-2 py-1 text-[0.65rem] transition group-open:rotate-180 ${styles.chip}`}>
            v
          </span>
        </span>
      </summary>
      <div className="mt-4 space-y-4">{children}</div>
    </details>
  );
}

interface GridProps {
  children: ReactNode;
}

function Grid({ children }: GridProps) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
}

interface SelectFieldProps {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  customValue?: string;
  customPlaceholder?: string;
  onCustomChange?: (value: string) => void;
  allowRandom?: boolean;
}

function SelectField({
  label,
  value,
  options,
  onChange,
  customValue,
  customPlaceholder,
  onCustomChange,
  allowRandom
}: SelectFieldProps) {
  const displayOptions =
    options[0] === "Auto" && !options.includes("Random")
      ? ["Auto", "Random", ...options.slice(1)]
      : allowRandom && !options.includes("Random")
        ? ["Random", ...options]
        : options;

  return (
    <FormField label={label}>
      <select className={selectClass} value={value} onChange={(event) => onChange(event.target.value)}>
        {displayOptions.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      {onCustomChange ? (
        <input
          className={`${inputClass} mt-2 py-2 text-xs`}
          value={customValue ?? ""}
          onChange={(event) => onCustomChange(event.target.value)}
          placeholder={customPlaceholder ?? `Custom ${label.toLowerCase()}`}
        />
      ) : null}
    </FormField>
  );
}
