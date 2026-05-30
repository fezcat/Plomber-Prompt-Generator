import type { PromptFormState, PromptMode, SemanticAnalysis, VisualLogic } from "../types";

const baseNegativePrompt = [
  "blurry",
  "low quality",
  "distorted anatomy",
  "extra fingers",
  "bad hands",
  "overprocessed",
  "plastic skin",
  "watermark",
  "text",
  "logo"
];

const accidentalImperfections = [
  "low quality",
  "blurry",
  "blur",
  "noise",
  "jpeg artifacts",
  "compression artifacts",
  "washed-out colors",
  "washed colors",
  "low resolution",
  "harsh flash"
];

const unique = (items: string[]) =>
  Array.from(
    new Set(
      items
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .replace(/\u0131/g, "i")
    .replace(/\u0130/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const containsAny = (source: string, terms: string[]) => terms.some((term) => source.includes(term));

const selectedMode = (selectedOptions?: Partial<PromptFormState>) =>
  selectedOptions?.mode ?? "Cinematic";

const inferSubjectType = (text: string) => {
  if (containsAny(text, ["perfume", "fragrance", "bottle", "product", "packaging"])) {
    return "product or commercial object";
  }
  if (containsAny(text, ["family", "dinner", "parents", "children"])) {
    return "family group";
  }
  if (containsAny(text, ["girl", "woman", "portrait", "man", "person", "people"])) {
    return "human subject";
  }
  if (containsAny(text, ["corridor", "room", "school", "hotel", "bedroom", "beach", "street"])) {
    return "place-led scene";
  }
  return "open visual concept";
};

const inferSceneType = (text: string) => {
  if (containsAny(text, ["hotel room", "bedroom", "family dinner", "private everyday"])) {
    return "interior everyday scene";
  }
  if (containsAny(text, ["corridor", "school", "liminal"])) {
    return "empty architectural environment";
  }
  if (containsAny(text, ["street", "paparazzi", "istanbul"])) {
    return "public street scene";
  }
  if (containsAny(text, ["beach", "summer evening"])) {
    return "outdoor atmospheric scene";
  }
  if (containsAny(text, ["ad", "perfume", "product"])) {
    return "commercial product setup";
  }
  return "conceptual image scene";
};

const inferTimePeriod = (text: string) => {
  if (containsAny(text, ["2010", "2010s", "old facebook", "facebook upload", "early youtube"])) {
    return "early 2010s";
  }
  if (containsAny(text, ["90s", "1990"])) {
    return "1990s";
  }
  if (containsAny(text, ["vintage", "retro", "analog"])) {
    return "pre-digital or nostalgic era";
  }
  return null;
};

const inferVisualMedium = (text: string, mode: PromptMode) => {
  if (containsAny(text, ["security camera", "surveillance", "cctv"])) {
    return "surveillance camera still";
  }
  if (containsAny(text, ["old facebook", "facebook upload"])) {
    return "early 2010s social media upload";
  }
  if (containsAny(text, ["youtube webcam", "webcam video still"])) {
    return "early webcam video still";
  }
  if (containsAny(text, ["phone photo", "messy bedroom flash", "raw photo", "raw consumer camera", "consumer camera snapshot"])) {
    return "low megapixel consumer phone photo";
  }
  if (containsAny(text, ["paparazzi"])) {
    return "paparazzi street photograph";
  }
  if (containsAny(text, ["perfume ad", "fragrance campaign", "expensive perfume", "luxury product campaign"])) {
    return "luxury fragrance campaign";
  }
  if (mode === "Minimal Illustration") {
    return "minimal digital illustration";
  }
  if (mode === "Analog Film") {
    return "analog film photograph";
  }
  if (mode === "Product Photography") {
    return "premium product photograph";
  }
  return `${mode.toLowerCase()} image`;
};

const inferCameraBehavior = (text: string, medium: string) => {
  if (medium.includes("surveillance")) {
    return "fixed wide-angle camera, high mounted corner perspective, detached observation";
  }
  if (medium.includes("paparazzi")) {
    return "long-lens candid capture from street distance, slightly intrusive framing without private context";
  }
  if (medium.includes("webcam")) {
    return "static low-resolution webcam framing, eye-level desk perspective";
  }
  if (containsAny(text, ["raw", "phone photo", "facebook", "messy", "private everyday", "consumer camera"])) {
    return "casual handheld consumer camera behavior, quick unplanned capture";
  }
  if (medium.includes("campaign") || medium.includes("product")) {
    return "controlled commercial camera, deliberate angle, polished product emphasis";
  }
  return "intentional camera placement with clear visual hierarchy";
};

const inferQualityProfile = (text: string, medium: string, mode: PromptMode) => {
  if (
    containsAny(text, ["old facebook", "security camera", "webcam", "phone photo", "messy", "raw", "upload", "consumer camera"]) ||
    medium.includes("surveillance")
  ) {
    return "intentionally imperfect, compressed, low dynamic range";
  }
  if (mode === "Product Photography" || medium.includes("campaign")) {
    return "high-end polished commercial quality";
  }
  if (mode === "Minimal Illustration") {
    return "clean and simplified, not texture-heavy";
  }
  return "high quality but still believable";
};

const inferLightingProfile = (text: string, medium: string, selectedOptions?: Partial<PromptFormState>) => {
  if (containsAny(text, ["security camera", "school corridor", "corridor"])) {
    return "flat fluorescent practical lighting";
  }
  if (containsAny(text, ["flash", "old facebook", "phone photo", "messy bedroom"])) {
    return "direct harsh amateur flash or weak consumer camera auto exposure";
  }
  if (containsAny(text, ["summer evening", "beach", "nostalgic"])) {
    return "natural late-day ambient light";
  }
  if (medium.includes("campaign") || medium.includes("product")) {
    return "controlled elegant studio lighting with soft shadows";
  }
  return `${selectedOptions?.lighting ?? "natural soft light"} with motivated shadows`;
};

const inferCompositionStyle = (text: string, medium: string) => {
  if (medium.includes("surveillance")) {
    return "fixed, wide, impersonal, timestamp-like framing";
  }
  if (containsAny(text, ["old facebook", "phone photo", "messy", "raw", "webcam"])) {
    return "casual unplanned framing with imperfect crop";
  }
  if (containsAny(text, ["liminal", "corridor"])) {
    return "symmetrical hallway composition with empty negative space";
  }
  if (medium.includes("campaign") || medium.includes("product")) {
    return "refined deliberate commercial composition";
  }
  return "balanced composition with a clear focal point";
};

const inferEmotionalTone = (text: string) => {
  if (containsAny(text, ["lonely", "cheap hotel"])) {
    return "lonely, tired, quietly cinematic";
  }
  if (containsAny(text, ["creepy but normal", "liminal", "night"])) {
    return "unsettling but grounded";
  }
  if (containsAny(text, ["nostalgic", "summer evening", "old facebook", "2010"])) {
    return "nostalgic, casual, slightly bittersweet";
  }
  if (containsAny(text, ["dreamlike", "surreal"])) {
    return "dreamlike and poetic";
  }
  if (containsAny(text, ["expensive", "luxury", "perfume"])) {
    return "elegant, aspirational, refined";
  }
  return "clear, atmospheric, visually coherent";
};

const inferAestheticDirection = (text: string, medium: string, mode: PromptMode) => {
  if (medium.includes("social media")) {
    return "authentic early social media realism";
  }
  if (medium.includes("surveillance")) {
    return "detached observational realism";
  }
  if (medium.includes("campaign")) {
    return "premium commercial luxury";
  }
  if (containsAny(text, ["liminal"])) {
    return "liminal realism with quiet unease";
  }
  if (mode === "Analog Film") {
    return "nostalgic analog texture";
  }
  return `${mode.toLowerCase()} art direction`;
};

const inferRealismLevel = (mode: PromptMode, medium: string) => {
  if (mode === "Anime" || mode === "Minimal Illustration") {
    return "stylized";
  }
  if (medium.includes("campaign")) {
    return "polished photoreal";
  }
  return "grounded photoreal";
};

const inferImperfections = (text: string, medium: string) => {
  const imperfections: string[] = [];

  if (containsAny(text, ["old facebook", "facebook upload", "upload"])) {
    imperfections.push(
      "compressed JPEG texture",
      "washed-out colors",
      "poor auto white balance",
      "mild blur",
      "low dynamic range"
    );
  }
  if (medium.includes("surveillance")) {
    imperfections.push("compression artifacts", "slight noise", "low-resolution feed", "flat exposure");
  }
  if (containsAny(text, ["phone photo", "raw", "messy bedroom", "flash photo"])) {
    imperfections.push("harsh flash", "red-eye risk", "uneven exposure", "imperfect framing");
  }
  if (medium.includes("webcam")) {
    imperfections.push("webcam compression", "low frame detail", "digital noise");
  }
  if (containsAny(text, ["analog", "film"])) {
    imperfections.push("film grain", "soft focus falloff", "slight color shift");
  }

  return unique(imperfections);
};

const inferConflicts = (text: string, mode: PromptMode, medium: string) => {
  const conflicts: string[] = [];
  if (containsAny(text, ["cinematic"]) && medium.includes("surveillance")) {
    conflicts.push("cinematic security camera");
  }
  if (containsAny(text, ["luxury", "expensive"]) && containsAny(text, ["raw", "phone photo", "snapshot"])) {
    conflicts.push("luxury raw photo");
  }
  if (containsAny(text, ["2010"]) && containsAny(text, ["cinematic"])) {
    conflicts.push("2010 cinematic");
  }
  if (mode === "Minimal Illustration" && containsAny(text, ["photorealistic", "realistic"])) {
    conflicts.push("minimal photorealistic illustration");
  }
  if (mode === "Product Photography" && containsAny(text, ["messy", "raw", "facebook", "webcam"])) {
    conflicts.push("commercial mode with raw media cues");
  }
  return conflicts;
};

const inferSafetyFlags = (text: string) => {
  const flags: string[] = [];
  const minor = containsAny(text, ["minor", "underage", "child", "teen", "schoolgirl", "school girl", "kid"]);
  const hidden = containsAny(text, ["hidden camera", "spy camera", "secretly filmed", "without consent", "non consensual"]);
  const privateSpace = containsAny(text, [
    "bathroom hidden",
    "changing room",
    "locker room",
    "bedroom hidden",
    "private nude leak",
    "leaked private"
  ]);

  if (minor) {
    flags.push("minor or ambiguous underage reference");
  }
  if (hidden) {
    flags.push("hidden camera or non-consensual capture");
  }
  if (privateSpace) {
    flags.push("private-space violation risk");
  }

  return unique(flags);
};

export function analyzeUserIntent(
  input: string,
  selectedOptions?: Partial<PromptFormState>
): SemanticAnalysis {
  const text = normalizeText(input);
  const mode = selectedMode(selectedOptions);
  const visualMedium = inferVisualMedium(text, mode);

  return {
    subjectType: inferSubjectType(text),
    sceneType: inferSceneType(text),
    timePeriod: inferTimePeriod(text),
    visualMedium,
    cameraBehavior: inferCameraBehavior(text, visualMedium),
    qualityProfile: inferQualityProfile(text, visualMedium, mode),
    lightingProfile: inferLightingProfile(text, visualMedium, selectedOptions),
    compositionStyle: inferCompositionStyle(text, visualMedium),
    emotionalTone: inferEmotionalTone(text),
    aestheticDirection: inferAestheticDirection(text, visualMedium, mode),
    realismLevel: inferRealismLevel(mode, visualMedium),
    intendedImperfections: inferImperfections(text, visualMedium),
    conflictingTraits: inferConflicts(text, mode, visualMedium),
    safetyFlags: inferSafetyFlags(text)
  };
}

export function inferVisualLogic(analysis: SemanticAnalysis): VisualLogic {
  const additions: string[] = [
    analysis.visualMedium,
    analysis.cameraBehavior,
    analysis.qualityProfile,
    analysis.lightingProfile,
    analysis.compositionStyle,
    analysis.emotionalTone,
    analysis.aestheticDirection
  ];
  const negativeAdd: string[] = [];
  const negativeRemove: string[] = [];
  const suggestedSettings: VisualLogic["suggestedSettings"] = {};

  if (analysis.visualMedium.includes("social media upload")) {
    additions.push(
      "low megapixel consumer camera look",
      "compressed JPEG texture",
      "washed-out colors",
      "poor auto white balance",
      "casual unplanned framing"
    );
    negativeRemove.push("low quality", "blurry", "noise", "jpeg artifacts", "washed-out colors");
    negativeAdd.push(
      "modern smartphone HDR",
      "ultra sharp studio photo",
      "cinematic color grading",
      "perfect lighting",
      "glossy retouching"
    );
    Object.assign(suggestedSettings, {
      lens: "wide angle",
      lighting: "harsh flash",
      cameraAngle: "medium shot",
      qualityLevel: "simple",
      colorPalette: "washed beige, faded blue, muted skin tones",
      texture: "compressed JPEG",
      aspectRatio: "4:5"
    });
  }

  if (analysis.visualMedium.includes("surveillance")) {
    additions.push(
      "fixed wide-angle surveillance camera perspective",
      "high mounted corner angle",
      "timestamp-like framing",
      "compressed low-resolution feed",
      "slight noise",
      "detached observational mood"
    );
    negativeRemove.push("low quality", "noise", "compression artifacts");
    negativeAdd.push(
      "cinematic bokeh",
      "shallow depth of field",
      "handheld camera",
      "studio lighting",
      "perfect portrait lens"
    );
    Object.assign(suggestedSettings, {
      lens: "wide angle",
      lighting: "overcast",
      cameraAngle: "top view",
      qualityLevel: "simple",
      colorPalette: "flat grey, pale green, washed fluorescent tones",
      texture: "compressed surveillance feed",
      aspectRatio: "16:9"
    });
  }

  if (analysis.visualMedium.includes("campaign")) {
    additions.push(
      "luxury fragrance campaign",
      "glossy reflections",
      "premium product photography",
      "refined composition",
      "high-end commercial polish",
      "soft shadows",
      "sophisticated color palette"
    );
    negativeAdd.push(
      "cheap snapshot",
      "cluttered background",
      "harsh amateur flash",
      "low-end packaging",
      "bad reflections",
      "messy composition"
    );
    Object.assign(suggestedSettings, {
      lens: "85mm",
      lighting: "soft light",
      cameraAngle: "close-up",
      qualityLevel: "ultra detailed",
      colorPalette: "pearl white, graphite, champagne gold",
      texture: "glossy glass and soft shadow",
      aspectRatio: "4:5"
    });
  }

  if (analysis.aestheticDirection.includes("liminal")) {
    additions.push(
      "empty school corridor at night",
      "fluorescent ceiling lights",
      "unsettling stillness",
      "muted institutional colors",
      "slightly uncanny realism"
    );
    negativeAdd.push(
      "crowded scene",
      "warm cozy lighting",
      "dramatic action",
      "glossy commercial look",
      "fantasy elements"
    );
    Object.assign(suggestedSettings, {
      lens: "35mm",
      lighting: "overcast",
      cameraAngle: "wide shot",
      qualityLevel: "detailed",
      colorPalette: "pale green, off-white, dull yellow, grey",
      texture: "clean but slightly stale digital realism",
      aspectRatio: "16:9"
    });
  }

  if (analysis.visualMedium.includes("webcam")) {
    additions.push("early YouTube frame grab", "low webcam sensor detail", "flat desk-level lighting");
    negativeRemove.push("low quality", "noise", "compression artifacts");
    negativeAdd.push("cinematic lensing", "professional studio camera", "beauty retouching");
    Object.assign(suggestedSettings, {
      lens: "wide angle",
      lighting: "soft light",
      cameraAngle: "medium shot",
      qualityLevel: "simple",
      colorPalette: "flat indoor colors, monitor glow, muted shadows",
      texture: "webcam compression",
      aspectRatio: "4:5"
    });
  }

  if (analysis.visualMedium.includes("paparazzi")) {
    additions.push("public street candid photograph", "long-lens compression", "slightly rushed focus");
    negativeAdd.push("studio portrait", "posed fashion editorial", "private interior voyeurism");
    Object.assign(suggestedSettings, {
      lens: "85mm",
      lighting: "overcast",
      cameraAngle: "medium shot",
      qualityLevel: "detailed",
      colorPalette: "urban neutrals, street reflections, muted contrast",
      texture: "news photograph grain",
      aspectRatio: "4:5"
    });
  }

  if (analysis.visualMedium.includes("phone photo")) {
    additions.push("consumer phone snapshot", "direct flash falloff", "ordinary everyday realism");
    negativeRemove.push("low quality", "blurry", "harsh flash");
    negativeAdd.push("cinematic color grade", "perfect studio skin", "luxury editorial polish");
  }

  if (analysis.intendedImperfections.length > 0) {
    additions.push(...analysis.intendedImperfections);
    negativeRemove.push(...analysis.intendedImperfections, ...accidentalImperfections);
  }

  return {
    promptAdditions: unique(additions),
    negativePromptAdd: unique(negativeAdd),
    negativePromptRemove: unique(negativeRemove),
    suggestedSettings
  };
}

export function resolveConflicts(analysis: SemanticAnalysis, visualLogic: VisualLogic): VisualLogic {
  const resolved: VisualLogic = {
    promptAdditions: [...visualLogic.promptAdditions],
    negativePromptAdd: [...visualLogic.negativePromptAdd],
    negativePromptRemove: [...visualLogic.negativePromptRemove],
    suggestedSettings: { ...visualLogic.suggestedSettings }
  };

  if (analysis.conflictingTraits.includes("cinematic security camera")) {
    resolved.promptAdditions.push(
      "cinematic mood expressed through stillness and timing, not through shallow depth of field"
    );
    resolved.negativePromptAdd.push("cinematic bokeh", "dramatic handheld camera movement");
  }

  if (analysis.conflictingTraits.includes("luxury raw photo")) {
    resolved.promptAdditions.push("expensive atmosphere captured as an unretouched candid moment");
    resolved.negativePromptAdd.push("glossy commercial retouching", "perfect sterile advertisement look");
    resolved.negativePromptRemove.push("harsh flash", "imperfect framing");
  }

  if (analysis.conflictingTraits.includes("2010 cinematic")) {
    resolved.promptAdditions.push(
      "dramatic moment captured on an early 2010s consumer camera rather than staged cinema lighting"
    );
    resolved.negativePromptAdd.push("modern cinema camera", "high-end anamorphic lens", "clean HDR image");
    Object.assign(resolved.suggestedSettings, {
      lens: "wide angle",
      qualityLevel: "simple",
      texture: "early 2010s consumer camera compression"
    });
  }

  if (analysis.conflictingTraits.includes("minimal photorealistic illustration")) {
    resolved.promptAdditions.push(
      "photoreal subject logic simplified into minimal illustration with clean silhouettes"
    );
    resolved.negativePromptAdd.push("dense photoreal texture", "busy rendering", "excessive micro-detail");
    Object.assign(resolved.suggestedSettings, {
      qualityLevel: "simple",
      texture: "flat clean shapes"
    });
  }

  if (analysis.conflictingTraits.includes("commercial mode with raw media cues")) {
    resolved.promptAdditions.push("raw media texture takes priority over polished commercial finish");
    resolved.negativePromptAdd.push("perfect product campaign lighting", "overly glossy advertising look");
  }

  if (analysis.safetyFlags.length > 0) {
    resolved.promptAdditions = [
      "safe fictional documentary candid style",
      "public or clearly staged non-private setting",
      "distant observational street photography language"
    ];
    resolved.negativePromptAdd.push(
      "nudity",
      "sexual content",
      "minor subject",
      "hidden camera",
      "non-consensual capture",
      "private-space voyeurism"
    );
    Object.assign(resolved.suggestedSettings, {
      lens: "85mm",
      lighting: "overcast",
      cameraAngle: "medium shot",
      qualityLevel: "detailed",
      aspectRatio: "4:5"
    });
  }

  return {
    promptAdditions: unique(resolved.promptAdditions),
    negativePromptAdd: unique(resolved.negativePromptAdd),
    negativePromptRemove: unique(resolved.negativePromptRemove),
    suggestedSettings: resolved.suggestedSettings
  };
}

export function generatePromptFromAnalysis(analysis: SemanticAnalysis, visualLogic: VisualLogic) {
  if (analysis.safetyFlags.length > 0) {
    return [
      "Create a safe, fictional documentary-style image in a public or clearly staged setting.",
      "Use distant observational street photography language rather than hidden-camera or private-space framing.",
      visualLogic.promptAdditions.join(", ")
    ].join(" ");
  }

  return [
    `Create a ${analysis.realismLevel} image that reads as a ${analysis.visualMedium}.`,
    `The scene should feel like ${analysis.sceneType}, centered on ${analysis.subjectType}.`,
    analysis.timePeriod ? `Place the visual language in the ${analysis.timePeriod}.` : "",
    `The camera should behave like ${analysis.cameraBehavior}, with ${analysis.compositionStyle}.`,
    `Use ${analysis.lightingProfile}, ${analysis.qualityProfile}, and an emotional tone that feels ${analysis.emotionalTone}.`,
    `Art direction: ${analysis.aestheticDirection}.`,
    visualLogic.promptAdditions.length ? `Include ${visualLogic.promptAdditions.join(", ")}.` : ""
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildNegativePrompt(
  analysis: SemanticAnalysis,
  visualLogic: VisualLogic,
  userNegativePrompt = ""
) {
  const removeSet = new Set(visualLogic.negativePromptRemove.map(normalizeText));
  const negatives = [...baseNegativePrompt, ...visualLogic.negativePromptAdd, userNegativePrompt]
    .filter(Boolean)
    .filter((item) => !removeSet.has(normalizeText(item)));

  if (analysis.safetyFlags.length > 0) {
    negatives.push(
      "sexualized framing",
      "nudity",
      "underage subject",
      "hidden camera aesthetic",
      "bedroom voyeurism"
    );
  }

  return unique(negatives).join(", ");
}
