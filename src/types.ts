export type PromptMode =
  | "Photorealistic"
  | "Cinematic"
  | "Fashion Editorial"
  | "Analog Film"
  | "Dark Moody"
  | "Candid iPhone Realism"
  | "Mature Editorial Short"
  | "NSFW Adult Mode"
  | "Minimal Illustration"
  | "Anime"
  | "Product Photography"
  | "Surreal"
  | "Custom";

export type PromptLength = "Short" | "Medium" | "Long";

export type UiLanguage = "English" | "Turkish";

export type TargetModel = "General" | "GPT Image 2" | "Nano Banana 2" | "Grok Imagine" | "FLUX" | "Midjourney" | "SDXL";

export type IdeaType =
  | "Realistic Scene"
  | "Portrait"
  | "Cinematic Scene"
  | "Product Photography"
  | "Fashion Editorial"
  | "Documentary"
  | "Surreal / Absurd"
  | "Meme / Funny Prompt"
  | "Random";

export type MemeCategory =
  | "reaction"
  | "turkish_everyday"
  | "office_work"
  | "school_student"
  | "family"
  | "social_awkwardness"
  | "internet_culture"
  | "low_quality_photo"
  | "stock_photo_parody";

export type LockSection = "core" | "subject" | "pose" | "clothing" | "scene" | "camera" | "finish" | "advanced";

export interface PromptFormState {
  idea: string;
  uiLanguage: UiLanguage;
  ideaType: IdeaType;
  targetModel: TargetModel;
  targetModelCustom: string;
  preserveReferenceIdentity: boolean;
  mode: PromptMode;
  cameraAngle: string;
  lighting: string;
  lens: string;
  styleIntensity: string;
  aspectRatio: string;
  qualityLevel: string;
  promptLength: PromptLength;
  subjectDetails: string;
  environment: string;
  mood: string;
  colorPalette: string;
  negativePrompt: string;
  extraInstructions: string;
  customStyle: string;
  visualMediumPreset: string;
  visualMediumCustom: string;
  framingPreset: string;
  framingCustom: string;
  posePreset: string;
  poseCategory: string;
  modelCameraPosePreset: string;
  modelCameraPoseCustom: string;
  modelMoodPreset: string;
  modelMoodCustom: string;
  poseCustom: string;
  subjectGender: string;
  subjectGenderCustom: string;
  agePresentation: string;
  agePresentationCustom: string;
  rolePreset: string;
  roleCustom: string;
  bodyTypePreset: string;
  bodyTypeCustom: string;
  hairstylePreset: string;
  hairstyleCustom: string;
  expressionPreset: string;
  expressionCustom: string;
  subjectCountPreset: string;
  subjectCountCustom: string;
  groupCompositionPreset: string;
  groupCompositionCustom: string;
  interactionPreset: string;
  interactionCustom: string;
  ethnicityPreset: string;
  ethnicityCustom: string;
  skinTonePreset: string;
  skinToneCustom: string;
  skinTexturePreset: string;
  skinTextureCustom: string;
  faceShapePreset: string;
  faceShapeCustom: string;
  facialStructurePreset: string;
  facialStructureCustom: string;
  nosePreset: string;
  noseCustom: string;
  eyeShapePreset: string;
  eyeShapeCustom: string;
  eyeColorPreset: string;
  eyeColorCustom: string;
  eyebrowPreset: string;
  eyebrowCustom: string;
  lipShapePreset: string;
  lipShapeCustom: string;
  hairColorPreset: string;
  hairColorCustom: string;
  hairTexturePreset: string;
  hairTextureCustom: string;
  distinctiveFeaturePreset: string;
  distinctiveFeatureCustom: string;
  makeupStylePreset: string;
  makeupBasePreset: string;
  makeupEyePreset: string;
  makeupLipPreset: string;
  makeupCheekPreset: string;
  makeupBrowLashPreset: string;
  makeupFinishPreset: string;
  makeupCustom: string;
  clothingCategory: string;
  clothingPreset: string;
  clothingCustom: string;
  accessoryPreset: string;
  accessoryCustom: string;
  topPreset: string;
  topCustom: string;
  bottomPreset: string;
  bottomCustom: string;
  shoesPreset: string;
  shoesCustom: string;
  placePreset: string;
  placeCustom: string;
  backgroundPreset: string;
  backgroundCustom: string;
  devicePreset: string;
  deviceCustom: string;
  eraPreset: string;
  eraCustom: string;
  colorGradePreset: string;
  colorGradeCustom: string;
  texturePreset: string;
  textureCustom: string;
  wardrobePreset: string;
  wardrobeCustom: string;
  sceneDetailPreset: string;
  sceneDetailCustom: string;
  cameraAngleCustom: string;
  lightingCustom: string;
  lensCustom: string;
  aspectRatioCustom: string;
  qualityLevelCustom: string;
  styleIntensityCustom: string;
  memeCategory: MemeCategory | "Random";
  memeSubject: string;
  memeSituation: string;
  memeExpression: string;
  memeComedicStyle: string;
  memeCameraStyle: string;
  memeCaptionIdea: string;
  lockPromptMode: boolean;
  lockedSections: Record<LockSection, boolean>;
}

export interface PromptJson {
  idea_type?: string;
  target_model: string;
  subject: string;
  subject_details: string;
  environment: string;
  visual_medium: string;
  style: string;
  lighting: string;
  camera: string;
  texture: string;
  mood: string;
  colors: string;
  meme_subject?: string;
  human_only?: boolean;
  category?: string;
  human_archetype?: string;
  absurd_situation?: string;
  facial_expression?: string;
  comedic_style?: string;
  camera_style?: string;
  caption_idea?: string;
  negative_prompt: string;
  final_prompt: string;
}

export interface SemanticAnalysis {
  subjectType: string;
  sceneType: string;
  timePeriod: string | null;
  visualMedium: string;
  cameraBehavior: string;
  qualityProfile: string;
  lightingProfile: string;
  compositionStyle: string;
  emotionalTone: string;
  aestheticDirection: string;
  realismLevel: string;
  intendedImperfections: string[];
  conflictingTraits: string[];
  safetyFlags: string[];
}

export interface VisualLogic {
  promptAdditions: string[];
  negativePromptAdd: string[];
  negativePromptRemove: string[];
  suggestedSettings: {
    lens?: string;
    lighting?: string;
    cameraAngle?: string;
    qualityLevel?: string;
    colorPalette?: string;
    texture?: string;
    aspectRatio?: string;
  };
}

export interface GeneratedPrompt {
  id: string;
  title: string;
  createdAt: string;
  mainPrompt: string;
  negativePrompt: string;
  modelTips: string[];
  promptJson: PromptJson;
  analysis: SemanticAnalysis;
  visualLogic: VisualLogic;
  safetyMessage?: string;
  captionIdea?: string;
  isFavorite: boolean;
}
