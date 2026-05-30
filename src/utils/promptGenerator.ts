import type {
  GeneratedPrompt,
  IdeaType,
  LockSection,
  MemeCategory,
  PromptFormState,
  PromptLength,
  PromptMode
} from "../types";
import {
  cameraAngles,
  clothingCategories,
  clothingPartOptions,
  clothingOptionsByCategory,
  faceDetailOptions,
  groupCompositionOptions,
  interactionOptions,
  modelCameraPoseOptions,
  modelMoodOptions,
  makeupOptions,
  lensOptions,
  lightingOptions,
  poseCategories,
  poseOptionsByCategory,
  selectableDetailOptions,
  subjectCountOptions
} from "../data/options";
import {
  analyzeUserIntent,
  buildNegativePrompt,
  inferVisualLogic,
  resolveConflicts
} from "./semanticEngine";

type RandomSeed = {
  idea: string;
  subjectDetails: string;
  environment: string;
  mood: string;
  colorPalette: string;
  lighting: string;
  cameraAngle: string;
  lens: string;
  mode: PromptMode;
};

type MemeCombo = {
  category: MemeCategory;
  subject: string;
  situation: string;
  expression: string;
  environment: string;
  comedicStyle: string;
  cameraStyle: string;
  captionIdea: string;
};

type HumanMemeArchetype = {
  id: string;
  label: string;
  description: string;
  compatibleCategories: MemeCategory[];
  promptTraits: string[];
};

type MemeSituation = {
  id: string;
  category: MemeCategory;
  description: string;
  humorLogic: string;
  promptAdditions: string[];
  captionTemplates: string[];
};

type MemeVisualStyle = {
  id: string;
  label: string;
  cameraTraits: string[];
  qualityTraits: string[];
  colorTraits: string[];
  negativePromptAdd: string[];
  negativePromptRemove: string[];
};

const modeGuidance: Record<PromptMode, string[]> = {
  Photorealistic: [
    "natural skin texture",
    "real-world camera behavior",
    "believable proportions",
    "documentary realism"
  ],
  Cinematic: [
    "cinematic composition",
    "layered atmosphere",
    "controlled depth of field",
    "expressive shadows"
  ],
  "Fashion Editorial": [
    "editorial styling",
    "polished wardrobe detail",
    "confident pose direction",
    "premium magazine finish"
  ],
  "Analog Film": [
    "35mm film grain",
    "washed colors",
    "imperfect framing",
    "subtle flash falloff"
  ],
  "Dark Moody": [
    "low-key contrast",
    "deep shadows",
    "muted tones",
    "quiet tension"
  ],
  "Candid iPhone Realism": [
    "instant iPhone snapshot realism",
    "handheld imperfect framing",
    "available practical light",
    "raw everyday texture",
    "staged or consensual observational feeling"
  ],
  "Mature Editorial Short": [
    "clearly mature 21+ subject",
    "tasteful editorial framing",
    "sensual but non-explicit mood",
    "compact natural-language brief"
  ],
  "NSFW Adult Mode": [
    "clearly mature subject",
    "sensual editorial wardrobe direction",
    "sensual pose and camera language",
    "flexible boudoir, fetish-fashion, raw iPhone or luxury bedroom aesthetic",
    "cohesive intimate visual brief with tasteful production-ready framing"
  ],
  "Minimal Illustration": [
    "clean linework",
    "simple iconic shapes",
    "clear silhouette",
    "reduced detail"
  ],
  Anime: [
    "expressive anime character design",
    "clean cel shading",
    "dynamic composition",
    "detailed background accents"
  ],
  "Product Photography": [
    "premium product staging",
    "sharp commercial detail",
    "controlled reflections",
    "clean background"
  ],
  Surreal: [
    "dreamlike visual logic",
    "unexpected scale shifts",
    "poetic symbolism",
    "strange but coherent details"
  ],
  Custom: [
    "clear art direction",
    "cohesive visual language",
    "well-defined composition",
    "intentional finish"
  ]
};

const modeNegativeAdditions: Partial<Record<PromptMode, string[]>> = {
  Photorealistic: ["uncanny face", "wax skin", "cgi look"],
  Cinematic: ["flat lighting", "cheap poster look"],
  "Candid iPhone Realism": ["polished studio look", "perfect commercial lighting", "glossy retouching"],
  "Mature Editorial Short": ["underage appearance", "explicit nudity", "non-consensual tone", "hidden-camera wording"],
  "NSFW Adult Mode": ["underage appearance", "non-consensual tone", "hidden-camera wording", "private violation", "graphic porn framing"],
  "Analog Film": ["digital oversharpening", "perfect sterile frame"],
  "Minimal Illustration": ["busy background", "excessive texture", "photorealistic detail"],
  Anime: ["mismatched eyes", "messy lineart"],
  "Product Photography": ["dirty surface", "warped product", "incorrect branding"],
  Surreal: ["random clutter", "incoherent composition"]
};

const ideaTypeModeMap: Partial<Record<IdeaType, PromptMode>> = {
  "Realistic Scene": "Photorealistic",
  Portrait: "Photorealistic",
  "Cinematic Scene": "Cinematic",
  "Product Photography": "Product Photography",
  "Fashion Editorial": "Fashion Editorial",
  Documentary: "Photorealistic",
  "Surreal / Absurd": "Surreal"
};

const turkishDictionary: Record<string, string> = {
  yalniz: "lonely",
  bir: "a",
  ve: "and",
  ile: "with",
  adam: "man",
  kadin: "woman",
  kiz: "girl",
  genc: "young",
  yasli: "elderly",
  cocuk: "child",
  istanbul: "Istanbul",
  turk: "Turkish",
  yagmurlu: "rainy",
  yagmur: "rain",
  yuruyen: "walking",
  yuruyor: "walking",
  kosan: "running",
  gece: "night",
  gunduz: "daytime",
  sabah: "morning",
  aksam: "evening",
  aile: "family",
  fotograf: "photo",
  eski: "old",
  retro: "retro",
  portre: "portrait",
  yumusak: "soft",
  pencere: "window",
  isigi: "light",
  sokak: "street",
  sehir: "city",
  manzara: "landscape",
  vapur: "ferry",
  metro: "subway",
  pazar: "market",
  oda: "room",
  salon: "living room",
  deniz: "sea",
  orman: "forest",
  araba: "car",
  ev: "house",
  kahve: "coffee",
  gunbatimi: "sunset",
  altinda: "under",
  icinde: "inside",
  uzerinde: "on",
  kirmizi: "red",
  mavi: "blue",
  yesil: "green",
  siyah: "black",
  beyaz: "white",
  sari: "yellow"
};

const randomSeeds: RandomSeed[] = [
  {
    idea: "raw Turkish girl 2010 phone photo",
    subjectDetails: "a casual everyday portrait moment with unpolished styling and natural expression",
    environment: "modest apartment interior with period furniture, patterned fabric and low-megapixel camera texture",
    mood: "nostalgic, private, ordinary",
    colorPalette: "washed beige, faded denim, warm indoor yellow",
    lighting: "harsh flash",
    cameraAngle: "medium shot",
    lens: "50mm",
    mode: "Analog Film"
  },
  {
    idea: "lonely man in a cheap hotel room",
    subjectDetails: "one tired traveler sitting still with a half-packed bag nearby",
    environment: "budget hotel room with thin curtains, old carpet, bedside lamp and blank walls",
    mood: "lonely, quiet, exhausted",
    colorPalette: "stale yellow, faded brown, muted green",
    lighting: "candle light",
    cameraAngle: "wide shot",
    lens: "35mm",
    mode: "Dark Moody"
  },
  {
    idea: "old Facebook upload",
    subjectDetails: "casual people caught in an imperfect social snapshot",
    environment: "early 2010s everyday interior with compressed JPEG texture and poor auto white balance",
    mood: "nostalgic, awkward, sincere",
    colorPalette: "washed-out colors, pale skin tones, faded blue",
    lighting: "harsh flash",
    cameraAngle: "medium shot",
    lens: "50mm",
    mode: "Analog Film"
  },
  {
    idea: "liminal school corridor at night",
    subjectDetails: "empty hallway with no visible students, only institutional traces",
    environment: "school corridor at night, lockers, tiled floor, fluorescent ceiling lights and distant dark doorways",
    mood: "unsettling, quiet, still",
    colorPalette: "muted institutional green, gray tile, cold white",
    lighting: "overcast",
    cameraAngle: "wide shot",
    lens: "wide angle",
    mode: "Photorealistic"
  },
  {
    idea: "expensive perfume ad",
    subjectDetails: "premium fragrance bottle with elegant reflections and controlled material detail",
    environment: "glossy stone surface, soft shadow gradients and refined product staging",
    mood: "luxurious, polished, seductive",
    colorPalette: "black lacquer, champagne gold, translucent amber",
    lighting: "soft light",
    cameraAngle: "close-up",
    lens: "85mm",
    mode: "Product Photography"
  },
  {
    idea: "messy bedroom flash photo",
    subjectDetails: "an unplanned everyday bedroom snapshot with casual posture and visible clutter",
    environment: "small bedroom with clothes on a chair, mirror edge, bedsheets and harsh flash falloff",
    mood: "raw, intimate, spontaneous",
    colorPalette: "warm beige, dull pink, blown-out white",
    lighting: "harsh flash",
    cameraAngle: "medium shot",
    lens: "wide angle",
    mode: "Analog Film"
  },
  {
    idea: "security camera still",
    subjectDetails: "a detached observational moment captured from a fixed corner camera",
    environment: "plain hallway, fluorescent light, compressed surveillance feed and high-mounted viewpoint",
    mood: "distant, tense, objective",
    colorPalette: "flat gray, cold green, low-saturation white",
    lighting: "overcast",
    cameraAngle: "top view",
    lens: "wide angle",
    mode: "Photorealistic"
  },
  {
    idea: "paparazzi street photo",
    subjectDetails: "a candid street moment with fast framing and imperfect focus",
    environment: "night street with parked cars, storefront reflections and distant flash glare",
    mood: "urgent, candid, glamorous but chaotic",
    colorPalette: "black asphalt, red tail lights, pale flash highlights",
    lighting: "neon light",
    cameraAngle: "medium shot",
    lens: "85mm",
    mode: "Photorealistic"
  },
  {
    idea: "nostalgic summer evening",
    subjectDetails: "a quiet human moment at the end of a warm day",
    environment: "balcony, open window, soft curtains, distant city sounds and late sunlight",
    mood: "nostalgic, tender, slow",
    colorPalette: "honey gold, faded blue, soft peach",
    lighting: "golden hour",
    cameraAngle: "medium shot",
    lens: "50mm",
    mode: "Cinematic"
  },
  {
    idea: "creepy but normal family dinner",
    subjectDetails: "ordinary family dinner arranged with subtle unease and still expressions",
    environment: "small dining room, simple table setting, dim overhead light and familiar household objects",
    mood: "uncanny, restrained, quietly tense",
    colorPalette: "brown wood, pale yellow, muted red",
    lighting: "candle light",
    cameraAngle: "wide shot",
    lens: "35mm",
    mode: "Dark Moody"
  },
  {
    idea: "dreamlike beach portrait",
    subjectDetails: "a serene portrait subject standing near the shoreline with soft movement",
    environment: "empty beach, low tide reflections, hazy horizon and gentle wind",
    mood: "dreamlike, calm, poetic",
    colorPalette: "mist blue, pearl white, soft sand",
    lighting: "soft light",
    cameraAngle: "medium shot",
    lens: "85mm",
    mode: "Surreal"
  },
  {
    idea: "early YouTube webcam video still",
    subjectDetails: "a low-resolution webcam frame with awkward direct-to-camera presence",
    environment: "bedroom desk setup, monitor glow, cheap webcam compression and flat indoor light",
    mood: "nostalgic, awkward, sincere",
    colorPalette: "washed blue, monitor white, dull beige",
    lighting: "soft light",
    cameraAngle: "close-up",
    lens: "wide angle",
    mode: "Analog Film"
  },
  {
    idea: "private everyday moment",
    subjectDetails: "a quiet staged slice of daily life with no sensational framing",
    environment: "lived-in interior with practical objects, soft window light and natural mess",
    mood: "intimate, honest, calm",
    colorPalette: "warm white, pale wood, muted gray",
    lighting: "soft light",
    cameraAngle: "medium shot",
    lens: "50mm",
    mode: "Photorealistic"
  },
  {
    idea: "documentary realism",
    subjectDetails: "a grounded real-world subject observed without glossy styling",
    environment: "ordinary urban environment with imperfect surfaces and natural human detail",
    mood: "honest, restrained, observational",
    colorPalette: "neutral gray, natural skin tones, muted street colors",
    lighting: "overcast",
    cameraAngle: "medium shot",
    lens: "35mm",
    mode: "Photorealistic"
  },
  {
    idea: "a quiet tea house floating above the Bosphorus",
    subjectDetails: "steam rising from tulip-shaped glasses and a solitary guest by the window",
    environment: "misty Istanbul skyline with ferry lights in the distance",
    mood: "melancholic, elegant, dreamlike",
    colorPalette: "deep teal, amber, soft cream",
    lighting: "candle light",
    cameraAngle: "wide shot",
    lens: "35mm",
    mode: "Surreal"
  },
  {
    idea: "retro Turkish family photo from 2010",
    subjectDetails: "parents and two children posing naturally in a modest living room",
    environment: "warm apartment interior with patterned curtains and a small TV cabinet",
    mood: "nostalgic, sincere, slightly awkward",
    colorPalette: "washed beige, burgundy, faded blue",
    lighting: "harsh flash",
    cameraAngle: "medium shot",
    lens: "50mm",
    mode: "Analog Film"
  },
  {
    idea: "a minimalist perfume bottle for a winter fragrance",
    subjectDetails: "frosted glass bottle with a silver cap and subtle condensation",
    environment: "clean stone surface with soft fabric shadows",
    mood: "calm, luxurious, precise",
    colorPalette: "icy blue, graphite, pearl white",
    lighting: "soft light",
    cameraAngle: "close-up",
    lens: "85mm",
    mode: "Product Photography"
  },
  {
    idea: "cinematic portrait of a woman in soft window light",
    subjectDetails: "natural expression, textured coat, subtle wind in her hair",
    environment: "old apartment room with sheer curtains and dust in the air",
    mood: "intimate, thoughtful, refined",
    colorPalette: "warm ivory, muted olive, soft brown",
    lighting: "soft light",
    cameraAngle: "close-up",
    lens: "85mm",
    mode: "Cinematic"
  },
  {
    idea: "a small astronaut discovering a glowing garden",
    subjectDetails: "tiny figure with a reflective helmet and careful body language",
    environment: "oversized luminous flowers under a black sky",
    mood: "curious, gentle, magical",
    colorPalette: "black, electric cyan, soft pink",
    lighting: "neon light",
    cameraAngle: "low angle",
    lens: "wide angle",
    mode: "Anime"
  }
];

const broadRandomArchive: RandomSeed[] = [
  {
    idea: "foggy mountain cabin at dawn",
    subjectDetails: "a small wooden cabin with smoke rising from the chimney",
    environment: "misty alpine valley, wet pine trees, distant blue ridges",
    mood: "quiet, atmospheric, cinematic",
    colorPalette: "cool blue, pale gold, damp forest green",
    lighting: "golden hour",
    cameraAngle: "wide shot",
    lens: "24mm",
    mode: "Photorealistic"
  },
  {
    idea: "premium headphones lifestyle product shot",
    subjectDetails: "minimal pearl-white wireless headphones on a matte geometric pedestal",
    environment: "clean studio surface with soft gradient backdrop",
    mood: "premium, clean, optimistic",
    colorPalette: "pearl white, warm cream, pale clay",
    lighting: "softbox studio light",
    cameraAngle: "close-up",
    lens: "85mm",
    mode: "Product Photography"
  },
  {
    idea: "rainy neon street portrait",
    subjectDetails: "ordinary person under an umbrella, wet jacket, reflective pavement",
    environment: "night city street with storefront reflections and passing headlights",
    mood: "lonely, cinematic, urban",
    colorPalette: "cyan, red neon, black asphalt",
    lighting: "neon light",
    cameraAngle: "medium shot",
    lens: "50mm",
    mode: "Cinematic"
  },
  {
    idea: "brutalist apartment interior in winter light",
    subjectDetails: "empty concrete room with a single chair and folded blanket",
    environment: "minimal brutalist apartment, raw concrete walls, large cold window",
    mood: "quiet, architectural, introspective",
    colorPalette: "concrete gray, cold blue, off-white",
    lighting: "window light",
    cameraAngle: "wide shot",
    lens: "28mm",
    mode: "Photorealistic"
  },
  {
    idea: "artisan coffee editorial still life",
    subjectDetails: "ceramic cup, coffee beans, linen napkin and steam",
    environment: "dark wooden table with hand-thrown ceramics and textured background",
    mood: "warm, tactile, artisanal",
    colorPalette: "espresso brown, linen beige, burnt amber",
    lighting: "low-key side light",
    cameraAngle: "close-up",
    lens: "85mm",
    mode: "Product Photography"
  },
  {
    idea: "macro photograph of morning dew on glass",
    subjectDetails: "tiny droplets forming abstract reflections and refractions",
    environment: "window surface with soft out-of-focus garden colors behind it",
    mood: "delicate, calm, abstract",
    colorPalette: "soft green, silver, pale yellow",
    lighting: "soft light",
    cameraAngle: "close-up",
    lens: "macro",
    mode: "Photorealistic"
  },
  {
    idea: "fashion editorial on a windy rooftop",
    subjectDetails: "model in structured coat, fabric moving in the wind, strong silhouette",
    environment: "urban rooftop at sunset with distant skyline",
    mood: "confident, editorial, dramatic",
    colorPalette: "charcoal, ivory, sunset orange",
    lighting: "golden hour",
    cameraAngle: "low angle",
    lens: "50mm",
    mode: "Fashion Editorial"
  },
  {
    idea: "documentary photo of a night-shift diner cook",
    subjectDetails: "tired cook wiping a stainless counter, apron stains, practical posture",
    environment: "small fluorescent diner kitchen after midnight",
    mood: "honest, tired, human",
    colorPalette: "stainless steel, warm yellow, faded red",
    lighting: "flat fluorescent light",
    cameraAngle: "medium shot",
    lens: "35mm",
    mode: "Photorealistic"
  },
  {
    idea: "surreal library flooded with shallow water",
    subjectDetails: "floating books, a single reading lamp still glowing, ripples on the floor",
    environment: "old library shelves disappearing into mist",
    mood: "dreamlike, strange, poetic",
    colorPalette: "deep teal, antique gold, dark wood",
    lighting: "candle light",
    cameraAngle: "wide shot",
    lens: "35mm",
    mode: "Surreal"
  },
  {
    idea: "retro mall food court photo from 2007",
    subjectDetails: "empty plastic tables, old signage, abandoned trays",
    environment: "early 2000s shopping mall food court with fluorescent ceiling lights",
    mood: "nostalgic, ordinary, slightly eerie",
    colorPalette: "faded orange, plastic red, pale tile",
    lighting: "flat fluorescent light",
    cameraAngle: "wide shot",
    lens: "old compact digital camera",
    mode: "Analog Film"
  },
  {
    idea: "futuristic greenhouse lab at night",
    subjectDetails: "rows of glowing plants, transparent tubes, condensation on glass",
    environment: "biotech greenhouse with blue utility lights and wet metal walkways",
    mood: "scientific, mysterious, luminous",
    colorPalette: "electric blue, leaf green, black glass",
    lighting: "neon light",
    cameraAngle: "wide shot",
    lens: "wide angle",
    mode: "Cinematic"
  },
  {
    idea: "minimal illustration of a tiny bakery storefront",
    subjectDetails: "simple baker silhouette, striped awning, small warm window",
    environment: "quiet street corner with simplified shapes and clean negative space",
    mood: "cozy, iconic, playful",
    colorPalette: "cream, soft red, warm brown",
    lighting: "soft light",
    cameraAngle: "front view",
    lens: "50mm",
    mode: "Minimal Illustration"
  }
];

const proceduralRandomSubjects = [
  "weathered ferry captain",
  "solo night bus passenger",
  "ceramic perfume bottle",
  "vintage electric guitar",
  "handmade silver ring",
  "storm over wheat fields",
  "empty metro platform",
  "modern desert house",
  "tiny street bakery",
  "rain-soaked taxi interior",
  "abandoned seaside amusement park",
  "luxury skincare jar",
  "old family television set",
  "neon laundromat",
  "glass sphere with reflected city lights",
  "runner resting after training",
  "architectural staircase",
  "chef plating late-night soup"
];

const proceduralRandomEnvironments = [
  "misty forest road at dawn",
  "night city sidewalk after rain",
  "minimal white studio with geometric props",
  "old apartment living room with patterned curtains",
  "brutalist concrete hallway",
  "sunlit Mediterranean terrace",
  "small diner kitchen after closing",
  "empty school corridor with fluorescent lights",
  "windy rooftop with skyline in the distance",
  "desert highway under storm clouds",
  "museum archive room with dusty shelves",
  "coastal cliff under blue hour sky",
  "subway station with tiled walls",
  "warm workshop full of tools",
  "luxury marble bathroom counter"
];

const proceduralRandomMoods = [
  "melancholic and cinematic",
  "clean and premium",
  "nostalgic and imperfect",
  "quietly surreal",
  "documentary and honest",
  "tense but ordinary",
  "dreamlike and soft",
  "minimal and iconic",
  "dramatic and high contrast",
  "warm and intimate"
];

const proceduralRandomPalettes = [
  "deep teal, amber and black",
  "washed beige, faded blue and warm yellow",
  "pearl white, graphite and soft cream",
  "neon magenta, cyan and wet asphalt black",
  "forest green, fog gray and pale gold",
  "espresso brown, linen beige and brass",
  "cold concrete gray, off-white and blue",
  "dusty pink, cream and muted red"
];

const humanMemeCategories: MemeCategory[] = [
  "reaction",
  "turkish_everyday",
  "office_work",
  "school_student",
  "family",
  "social_awkwardness",
  "internet_culture",
  "low_quality_photo",
  "stock_photo_parody"
];

const humanMemeArchetypes: HumanMemeArchetype[] = [
  {
    id: "confused_turkish_uncle",
    label: "confused Turkish uncle",
    description: "middle-aged man reacting with total disbelief to a small everyday problem",
    compatibleCategories: ["reaction", "turkish_everyday", "family", "internet_culture", "low_quality_photo"],
    promptTraits: ["serious moustached face", "old sweater", "overly dramatic stillness"]
  },
  {
    id: "tired_office_worker",
    label: "tired office worker",
    description: "employee trying to stay professional while visibly losing hope",
    compatibleCategories: ["reaction", "office_work", "social_awkwardness", "stock_photo_parody"],
    promptTraits: ["wrinkled shirt", "empty coffee cup", "deadpan office posture"]
  },
  {
    id: "nervous_student",
    label: "nervous student",
    description: "student pretending to understand something while panic leaks through the face",
    compatibleCategories: ["reaction", "school_student", "internet_culture", "low_quality_photo"],
    promptTraits: ["backpack strap", "notebook held too tightly", "frozen classroom posture"]
  },
  {
    id: "dramatic_aunt",
    label: "dramatic aunt with a tea glass",
    description: "family gathering commentator reacting like the situation is breaking news",
    compatibleCategories: ["turkish_everyday", "family", "reaction", "low_quality_photo"],
    promptTraits: ["tea glass in hand", "raised eyebrows", "living room authority"]
  },
  {
    id: "exhausted_cashier",
    label: "exhausted cashier",
    description: "retail worker processing one more absurd customer moment",
    compatibleCategories: ["reaction", "turkish_everyday", "office_work", "low_quality_photo"],
    promptTraits: ["supermarket vest", "receipt roll nearby", "thousand-yard stare"]
  },
  {
    id: "awkward_teenager",
    label: "awkward teenager",
    description: "young person trapped in a social or family situation with no escape route",
    compatibleCategories: ["school_student", "family", "social_awkwardness", "internet_culture"],
    promptTraits: ["stiff shoulders", "forced polite smile", "phone hidden in hand"]
  },
  {
    id: "serious_apartment_manager",
    label: "serious apartment manager",
    description: "person standing with unnecessary authority over a tiny building problem",
    compatibleCategories: ["turkish_everyday", "family", "reaction", "low_quality_photo"],
    promptTraits: ["keys in hand", "formal cardigan", "committee-level seriousness"]
  },
  {
    id: "stressed_young_man",
    label: "stressed young man",
    description: "ordinary man reacting to modern life with visible internal buffering",
    compatibleCategories: ["reaction", "internet_culture", "social_awkwardness", "turkish_everyday"],
    promptTraits: ["phone held close", "messy hair", "half-standing panic"]
  },
  {
    id: "overwhelmed_mother",
    label: "overwhelmed mother",
    description: "mother handling a small domestic chaos like a national emergency",
    compatibleCategories: ["family", "turkish_everyday", "reaction", "low_quality_photo"],
    promptTraits: ["house clothes", "one hand raised mid-sentence", "practical kitchen authority"]
  },
  {
    id: "disappointed_father",
    label: "disappointed father",
    description: "father silently judging a technology problem or household surprise",
    compatibleCategories: ["family", "turkish_everyday", "reaction", "internet_culture"],
    promptTraits: ["remote control nearby", "furrowed brow", "silent verdict posture"]
  },
  {
    id: "bored_security_guard",
    label: "bored security guard",
    description: "night shift worker reacting slowly to something mildly unbelievable",
    compatibleCategories: ["reaction", "office_work", "low_quality_photo", "internet_culture"],
    promptTraits: ["security vest", "plastic chair", "tired fluorescent expression"]
  },
  {
    id: "overconfident_explainer",
    label: "overly confident man explaining something wrong",
    description: "person explaining nonsense with the confidence of a documentary narrator",
    compatibleCategories: ["reaction", "turkish_everyday", "office_work", "internet_culture", "stock_photo_parody"],
    promptTraits: ["pointing finger", "confident wrongness", "audience silently suffering"]
  }
];

const memeSituationsArchive: MemeSituation[] = [
  {
    id: "late_realization",
    category: "reaction",
    description: "realizing something obvious five minutes too late",
    humorLogic: "delayed understanding shown through a frozen reaction",
    promptAdditions: ["phone screen glow", "body frozen mid-motion", "background people unaware"],
    captionTemplates: ["when your brain finally loads", "me understanding the joke three exits later", "the exact second it clicks"]
  },
  {
    id: "wrong_message",
    category: "reaction",
    description: "realizing the message was sent to the wrong person",
    humorLogic: "private panic becomes visible in a public face",
    promptAdditions: ["phone held too close", "eyes locked on screen", "one hand hovering uselessly"],
    captionTemplates: ["when the message leaves before your soul does", "POV: wrong chat", "me trying to delete my entire personality"]
  },
  {
    id: "electricity_bill",
    category: "reaction",
    description: "checking the electricity bill",
    humorLogic: "financial shock treated like a dramatic plot twist",
    promptAdditions: ["paper bill on table", "kitchen chair pulled back", "silent disbelief"],
    captionTemplates: ["when the bill arrives before your salary", "me reading the electricity bill like a thriller", "the meter was the villain all along"]
  },
  {
    id: "market_price",
    category: "turkish_everyday",
    description: "freezing in the market after asking the price",
    humorLogic: "ordinary shopping turns into existential math",
    promptAdditions: ["market stall", "plastic bags", "price tag visible but not readable"],
    captionTemplates: ["when you ask the price and become quiet", "me calculating if tomatoes are a luxury item", "pazar economy seminar"]
  },
  {
    id: "minibus_money",
    category: "turkish_everyday",
    description: "passing minibus fare forward with too much responsibility",
    humorLogic: "tiny public transport task becomes a serious mission",
    promptAdditions: ["crowded minibus aisle", "coins in hand", "people watching from every direction"],
    captionTemplates: ["when the whole minibus economy depends on you", "me becoming finance minister for 12 seconds", "dolmus transfer department"]
  },
  {
    id: "family_whatsapp",
    category: "turkish_everyday",
    description: "getting added to a family WhatsApp group argument",
    humorLogic: "digital family drama enters the room through one notification",
    promptAdditions: ["phone notification glow", "family living room", "person staring in quiet regret"],
    captionTemplates: ["when the family group starts typing", "me opening WhatsApp and choosing silence", "new message from emotional damage department"]
  },
  {
    id: "last_minute_task",
    category: "office_work",
    description: "receiving a new task at Friday 17:59",
    humorLogic: "professional face collapses at the worst possible time",
    promptAdditions: ["office clock", "open laptop", "half-packed bag"],
    captionTemplates: ["Friday 17:59: we have a small thing", "when ASAP enters the chat", "me watching the weekend disappear"]
  },
  {
    id: "printer_argument",
    category: "office_work",
    description: "arguing with a broken printer",
    humorLogic: "human frustration aimed at office machinery",
    promptAdditions: ["jammed paper tray", "fluorescent office corner", "coworker pretending not to see"],
    captionTemplates: ["me negotiating with the printer again", "when the printer chooses violence", "office diplomacy has failed"]
  },
  {
    id: "meeting_fake_notes",
    category: "office_work",
    description: "pretending to take notes during a meeting while understanding nothing",
    humorLogic: "fake competence with visible panic",
    promptAdditions: ["meeting table", "notebook full of random lines", "serious nodding"],
    captionTemplates: ["me pretending I understood the assignment", "professional nodding, zero data", "this meeting could have been a prophecy"]
  },
  {
    id: "exam_skipped_topic",
    category: "school_student",
    description: "seeing the exam question from the only topic they skipped",
    humorLogic: "academic overconfidence collapses instantly",
    promptAdditions: ["classroom desk", "exam paper", "pencil frozen mid-air"],
    captionTemplates: ["when the teacher said this topic will not be in the exam", "me meeting the one chapter I ignored", "academic betrayal in 4K but low quality"]
  },
  {
    id: "board_freeze",
    category: "school_student",
    description: "freezing after being called to the board",
    humorLogic: "public performance anxiety in a tiny classroom moment",
    promptAdditions: ["chalkboard", "classmates blurred behind", "marker held like evidence"],
    captionTemplates: ["when the board calls your soul", "me explaining nothing with confidence", "the silence had subtitles"]
  },
  {
    id: "remote_missing",
    category: "family",
    description: "family panic after the remote control disappears",
    humorLogic: "minor household object becomes family crisis",
    promptAdditions: ["sofa cushions lifted", "TV glowing", "everyone looking guilty"],
    captionTemplates: ["when the remote disappears and the investigation begins", "family emergency level: remote", "nobody leaves until Kanal D is restored"]
  },
  {
    id: "bayram_questions",
    category: "family",
    description: "surviving holiday visit questions about school, work and marriage",
    humorLogic: "polite smile under social interrogation",
    promptAdditions: ["crowded living room", "tea glasses", "relatives leaning in"],
    captionTemplates: ["when bayram turns into a job interview", "me answering the same question since 2012", "holiday interrogation lighting"]
  },
  {
    id: "wrong_wave",
    category: "social_awkwardness",
    description: "waving at the wrong person and trying to turn it into a stretch",
    humorLogic: "social error disguised badly as normal behavior",
    promptAdditions: ["hand stuck mid-air", "street background", "forced recovery pose"],
    captionTemplates: ["when the wave was not for you", "me converting embarrassment into exercise", "social recovery failed"]
  },
  {
    id: "joke_no_laugh",
    category: "social_awkwardness",
    description: "making a joke and watching nobody laugh",
    humorLogic: "silence becomes the punchline",
    promptAdditions: ["group table", "empty smiles", "person frozen after punchline"],
    captionTemplates: ["when the joke files for bankruptcy", "me waiting for the laugh track", "the room chose violence silently"]
  },
  {
    id: "package_refresh",
    category: "internet_culture",
    description: "refreshing the cargo tracking page every two minutes",
    humorLogic: "modern impatience expressed as ritual monitoring",
    promptAdditions: ["laptop screen glow", "phone in other hand", "same tracking page open"],
    captionTemplates: ["POV: arriving in two days means refresh now", "me supervising logistics from my bedroom", "cargo tracking CEO"]
  },
  {
    id: "online_cart",
    category: "internet_culture",
    description: "looking at the online shopping cart and questioning the salary",
    humorLogic: "digital shopping turns into personal finance horror",
    promptAdditions: ["bedroom desk", "laptop cart page glow", "calculator open"],
    captionTemplates: ["when the cart total starts speaking Latin", "me vs my salary: final boss", "checkout? more like check yourself"]
  },
  {
    id: "bad_crop_face",
    category: "low_quality_photo",
    description: "accidental badly cropped human reaction photo at a family gathering",
    humorLogic: "unintentional framing makes the reaction funnier",
    promptAdditions: ["half-visible face", "flash glare", "random shoulder blocking frame"],
    captionTemplates: ["why do I look like a witness", "old Facebook found footage", "this photo was taken by pure chaos"]
  },
  {
    id: "happy_empty_screen",
    category: "stock_photo_parody",
    description: "office team smiling at an empty laptop screen like it solved everything",
    humorLogic: "corporate stock optimism becomes absurd",
    promptAdditions: ["blank laptop screen", "unnatural thumbs-up", "overly bright meeting room"],
    captionTemplates: ["teamwork after opening a PDF", "when the graph is just vibes", "corporate happiness downloaded successfully"]
  }
];

const memeExpressions = [
  "extremely judgmental stare",
  "overconfident serious face",
  "deadpan exhaustion",
  "wide-eyed panic",
  "fake calm with visible stress",
  "dramatic betrayal expression",
  "blank old Facebook flash-photo stare",
  "tiny proud smile after making everything worse",
  "confused squint directly at the camera",
  "defeated thousand-yard stare"
];

const memeEnvironments = [
  "messy Turkish apartment kitchen",
  "cheap office break room",
  "fluorescent-lit kebab shop",
  "crowded family living room with old furniture",
  "small corner store at night",
  "budget hotel room with ugly curtains",
  "school classroom with a dusty whiteboard",
  "public bus interior during rush hour",
  "cluttered bedroom desk setup",
  "municipal waiting room with plastic chairs"
];

const memeVisualStyles: MemeVisualStyle[] = [
  {
    id: "old_facebook",
    label: "early 2010s Facebook meme",
    cameraTraits: ["badly cropped phone photo", "direct on-camera flash", "slight accidental tilt"],
    qualityTraits: ["old Facebook upload compression", "visible JPEG artifacts", "low-resolution sensor noise"],
    colorTraits: ["washed-out colors", "bad auto white balance", "flat indoor tones"],
    negativePromptAdd: ["perfect studio lighting", "polished commercial look", "beauty retouching"],
    negativePromptRemove: ["low quality", "jpeg artifacts", "bad crop", "harsh flash"]
  },
  {
    id: "whatsapp_forward",
    label: "low-resolution WhatsApp forward aesthetic",
    cameraTraits: ["awkward zoomed-in reaction shot", "phone screenshot feeling", "slightly off-center framing"],
    qualityTraits: ["blurry low-resolution screenshot", "compression artifacts", "soft focus"],
    colorTraits: ["dull mixed indoor colors", "greenish phone processing"],
    negativePromptAdd: ["clean corporate stock photo", "premium editorial color grading", "ultra sharp studio portrait"],
    negativePromptRemove: ["blurry", "low quality", "compression artifacts"]
  },
  {
    id: "awkward_stock",
    label: "awkward stock photo parody",
    cameraTraits: ["staged office camera angle", "too-bright corporate framing", "uncomfortable group composition"],
    qualityTraits: ["fake cheerful stock-photo clarity", "slightly plastic expressions", "overlit room"],
    colorTraits: ["generic office blues", "flat white background", "sterile corporate color"],
    negativePromptAdd: ["serious fashion editorial", "luxury campaign", "cinematic drama"],
    negativePromptRemove: ["awkward pose", "overexposed lighting"]
  },
  {
    id: "turkish_social",
    label: "2010 Turkish social media photo",
    cameraTraits: ["cheap compact camera photo", "harsh flash snapshot", "loose accidental framing"],
    qualityTraits: ["low dynamic range", "consumer camera noise", "slight motion blur"],
    colorTraits: ["warm yellow indoor cast", "faded beige walls", "washed skin tones"],
    negativePromptAdd: ["modern smartphone HDR", "glossy influencer photo", "perfect bokeh"],
    negativePromptRemove: ["harsh flash", "motion blur", "washed-out colors"]
  },
  {
    id: "fake_documentary",
    label: "fake documentary still",
    cameraTraits: ["observational handheld snapshot", "medium-wide reaction framing", "slightly late shutter timing"],
    qualityTraits: ["realistic everyday imperfection", "minor blur", "natural clutter"],
    colorTraits: ["raw documentary color", "fluorescent practical light"],
    negativePromptAdd: ["fantasy styling", "heroic cinematic poster", "perfect fashion pose"],
    negativePromptRemove: ["clutter", "minor blur", "flat lighting"]
  }
];

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

const randomSelectableValue = (value: string, options: string[]) => {
  if (value !== "Random") {
    return value;
  }

  const candidates = options.filter((option) => option !== "Auto" && option !== "Random");
  return pick(candidates.length ? candidates : options);
};

const resolveRandomSelections = (state: PromptFormState): PromptFormState => {
  const poseCategory = randomSelectableValue(state.poseCategory, poseCategories);
  const poseOptions =
    poseCategory === "Auto" ? selectableDetailOptions.pose : poseOptionsByCategory[poseCategory] ?? selectableDetailOptions.pose;
  const clothingCategory = randomSelectableValue(state.clothingCategory, clothingCategories);
  const clothingOptions =
    clothingCategory === "Auto"
      ? selectableDetailOptions.clothing
      : clothingOptionsByCategory[clothingCategory] ?? selectableDetailOptions.clothing;

  return {
    ...state,
    visualMediumPreset: randomSelectableValue(state.visualMediumPreset, selectableDetailOptions.visualMedium),
    framingPreset: randomSelectableValue(state.framingPreset, selectableDetailOptions.framing),
    cameraAngle: randomSelectableValue(state.cameraAngle, cameraAngles),
    lighting: randomSelectableValue(state.lighting, lightingOptions),
    lens: randomSelectableValue(state.lens, lensOptions),
    poseCategory,
    modelCameraPosePreset: randomSelectableValue(state.modelCameraPosePreset, modelCameraPoseOptions),
    modelMoodPreset: randomSelectableValue(state.modelMoodPreset, modelMoodOptions),
    posePreset: randomSelectableValue(state.posePreset, poseOptions),
    subjectGender: randomSelectableValue(state.subjectGender, selectableDetailOptions.gender),
    agePresentation: randomSelectableValue(state.agePresentation, selectableDetailOptions.agePresentation),
    rolePreset: randomSelectableValue(state.rolePreset, selectableDetailOptions.role),
    bodyTypePreset: randomSelectableValue(state.bodyTypePreset, selectableDetailOptions.bodyType),
    hairstylePreset: randomSelectableValue(state.hairstylePreset, selectableDetailOptions.hairstyle),
    expressionPreset: randomSelectableValue(state.expressionPreset, selectableDetailOptions.expression),
    subjectCountPreset: randomSelectableValue(state.subjectCountPreset, subjectCountOptions),
    groupCompositionPreset: randomSelectableValue(state.groupCompositionPreset, groupCompositionOptions),
    interactionPreset: randomSelectableValue(state.interactionPreset, interactionOptions),
    ethnicityPreset: randomSelectableValue(state.ethnicityPreset, faceDetailOptions.ethnicity),
    skinTonePreset: randomSelectableValue(state.skinTonePreset, faceDetailOptions.skinTone),
    skinTexturePreset: randomSelectableValue(state.skinTexturePreset, faceDetailOptions.skinTexture),
    faceShapePreset: randomSelectableValue(state.faceShapePreset, faceDetailOptions.faceShape),
    facialStructurePreset: randomSelectableValue(state.facialStructurePreset, faceDetailOptions.facialStructure),
    nosePreset: randomSelectableValue(state.nosePreset, faceDetailOptions.nose),
    eyeShapePreset: randomSelectableValue(state.eyeShapePreset, faceDetailOptions.eyeShape),
    eyeColorPreset: randomSelectableValue(state.eyeColorPreset, faceDetailOptions.eyeColor),
    eyebrowPreset: randomSelectableValue(state.eyebrowPreset, faceDetailOptions.eyebrow),
    lipShapePreset: randomSelectableValue(state.lipShapePreset, faceDetailOptions.lipShape),
    hairColorPreset: randomSelectableValue(state.hairColorPreset, faceDetailOptions.hairColor),
    hairTexturePreset: randomSelectableValue(state.hairTexturePreset, faceDetailOptions.hairTexture),
    distinctiveFeaturePreset: randomSelectableValue(state.distinctiveFeaturePreset, faceDetailOptions.distinctiveFeature),
    makeupStylePreset: randomSelectableValue(state.makeupStylePreset, makeupOptions.style),
    makeupBasePreset: randomSelectableValue(state.makeupBasePreset, makeupOptions.base),
    makeupEyePreset: randomSelectableValue(state.makeupEyePreset, makeupOptions.eye),
    makeupLipPreset: randomSelectableValue(state.makeupLipPreset, makeupOptions.lip),
    makeupCheekPreset: randomSelectableValue(state.makeupCheekPreset, makeupOptions.cheek),
    makeupBrowLashPreset: randomSelectableValue(state.makeupBrowLashPreset, makeupOptions.browLash),
    makeupFinishPreset: randomSelectableValue(state.makeupFinishPreset, makeupOptions.finish),
    clothingCategory,
    clothingPreset: randomSelectableValue(state.clothingPreset, clothingOptions),
    accessoryPreset: randomSelectableValue(state.accessoryPreset, clothingPartOptions.accessory),
    topPreset: randomSelectableValue(state.topPreset, clothingPartOptions.top),
    bottomPreset: randomSelectableValue(state.bottomPreset, clothingPartOptions.bottom),
    shoesPreset: randomSelectableValue(state.shoesPreset, clothingPartOptions.shoes),
    placePreset: randomSelectableValue(state.placePreset, selectableDetailOptions.place),
    backgroundPreset: randomSelectableValue(state.backgroundPreset, selectableDetailOptions.background),
    devicePreset: randomSelectableValue(state.devicePreset, selectableDetailOptions.device),
    eraPreset: randomSelectableValue(state.eraPreset, selectableDetailOptions.era),
    colorGradePreset: randomSelectableValue(state.colorGradePreset, selectableDetailOptions.colorGrade),
    texturePreset: randomSelectableValue(state.texturePreset, selectableDetailOptions.texture),
    wardrobePreset: randomSelectableValue(state.wardrobePreset, selectableDetailOptions.wardrobe),
    sceneDetailPreset: randomSelectableValue(state.sceneDetailPreset, selectableDetailOptions.sceneDetail)
  };
};

const compact = (items: Array<string | undefined | null>) =>
  items.map((item) => item?.trim()).filter(Boolean) as string[];

const sentence = (parts: string[]) => parts.join(", ").replace(/\s+/g, " ").trim();

const selectedDetailParts = (state: PromptFormState) =>
  compact([
    state.targetModelCustom,
    state.visualMediumPreset !== "Auto" ? state.visualMediumPreset : undefined,
    state.visualMediumCustom,
    state.framingPreset !== "Auto" ? state.framingPreset : undefined,
    state.framingCustom,
    state.posePreset !== "Auto" ? state.posePreset : undefined,
    state.poseCategory !== "Auto" ? state.poseCategory : undefined,
    state.modelCameraPosePreset !== "Auto" ? state.modelCameraPosePreset : undefined,
    state.modelCameraPoseCustom,
    state.poseCustom,
    state.subjectGender !== "Auto" ? state.subjectGender : undefined,
    state.subjectGenderCustom,
    state.agePresentation !== "Auto" ? state.agePresentation : undefined,
    state.agePresentationCustom,
    state.rolePreset !== "Auto" ? state.rolePreset : undefined,
    state.roleCustom,
    state.bodyTypePreset !== "Auto" ? state.bodyTypePreset : undefined,
    state.bodyTypeCustom,
    state.hairstylePreset !== "Auto" ? state.hairstylePreset : undefined,
    state.hairstyleCustom,
    state.expressionPreset !== "Auto" ? state.expressionPreset : undefined,
    state.expressionCustom,
    state.subjectCountPreset !== "Auto" ? state.subjectCountPreset : undefined,
    state.subjectCountCustom,
    state.groupCompositionPreset !== "Auto" ? state.groupCompositionPreset : undefined,
    state.groupCompositionCustom,
    state.interactionPreset !== "Auto" ? state.interactionPreset : undefined,
    state.interactionCustom,
    state.ethnicityPreset !== "Auto" ? state.ethnicityPreset : undefined,
    state.ethnicityCustom,
    state.skinTonePreset !== "Auto" ? state.skinTonePreset : undefined,
    state.skinToneCustom,
    state.skinTexturePreset !== "Auto" ? state.skinTexturePreset : undefined,
    state.skinTextureCustom,
    state.faceShapePreset !== "Auto" ? state.faceShapePreset : undefined,
    state.faceShapeCustom,
    state.facialStructurePreset !== "Auto" ? state.facialStructurePreset : undefined,
    state.facialStructureCustom,
    state.nosePreset !== "Auto" ? state.nosePreset : undefined,
    state.noseCustom,
    state.eyeShapePreset !== "Auto" ? state.eyeShapePreset : undefined,
    state.eyeShapeCustom,
    state.eyeColorPreset !== "Auto" ? state.eyeColorPreset : undefined,
    state.eyeColorCustom,
    state.eyebrowPreset !== "Auto" ? state.eyebrowPreset : undefined,
    state.eyebrowCustom,
    state.lipShapePreset !== "Auto" ? state.lipShapePreset : undefined,
    state.lipShapeCustom,
    state.hairColorPreset !== "Auto" ? state.hairColorPreset : undefined,
    state.hairColorCustom,
    state.hairTexturePreset !== "Auto" ? state.hairTexturePreset : undefined,
    state.hairTextureCustom,
    state.distinctiveFeaturePreset !== "Auto" ? state.distinctiveFeaturePreset : undefined,
    state.distinctiveFeatureCustom,
    state.makeupStylePreset !== "Auto" ? state.makeupStylePreset : undefined,
    state.makeupBasePreset !== "Auto" ? state.makeupBasePreset : undefined,
    state.makeupEyePreset !== "Auto" ? state.makeupEyePreset : undefined,
    state.makeupLipPreset !== "Auto" ? state.makeupLipPreset : undefined,
    state.makeupCheekPreset !== "Auto" ? state.makeupCheekPreset : undefined,
    state.makeupBrowLashPreset !== "Auto" ? state.makeupBrowLashPreset : undefined,
    state.makeupFinishPreset !== "Auto" ? state.makeupFinishPreset : undefined,
    state.makeupCustom,
    state.clothingCategory !== "Auto" ? state.clothingCategory : undefined,
    state.clothingPreset !== "Auto" ? state.clothingPreset : undefined,
    state.clothingCustom,
    state.accessoryPreset !== "Auto" ? state.accessoryPreset : undefined,
    state.accessoryCustom,
    state.topPreset !== "Auto" ? state.topPreset : undefined,
    state.topCustom,
    state.bottomPreset !== "Auto" ? state.bottomPreset : undefined,
    state.bottomCustom,
    state.shoesPreset !== "Auto" ? state.shoesPreset : undefined,
    state.shoesCustom,
    state.placePreset !== "Auto" ? state.placePreset : undefined,
    state.placeCustom,
    state.backgroundPreset !== "Auto" ? state.backgroundPreset : undefined,
    state.backgroundCustom,
    state.devicePreset !== "Auto" ? state.devicePreset : undefined,
    state.deviceCustom,
    state.eraPreset !== "Auto" ? state.eraPreset : undefined,
    state.eraCustom,
    state.colorGradePreset !== "Auto" ? state.colorGradePreset : undefined,
    state.colorGradeCustom,
    state.texturePreset !== "Auto" ? state.texturePreset : undefined,
    state.textureCustom,
    state.wardrobePreset !== "Auto" ? state.wardrobePreset : undefined,
    state.wardrobeCustom,
    state.sceneDetailPreset !== "Auto" ? state.sceneDetailPreset : undefined,
    state.sceneDetailCustom,
    state.cameraAngleCustom,
    state.lightingCustom,
    state.lensCustom,
    state.aspectRatioCustom,
    state.qualityLevelCustom,
    state.styleIntensityCustom
  ]);

const normalizeTurkishToken = (value: string) =>
  value
    .toLowerCase()
    .replace(/\u0131/g, "i")
    .replace(/\u0130/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const hasTurkishSignal = (value: string) =>
  /[\u00e7\u011f\u0131\u00f6\u015f\u00fc\u00c7\u011e\u0130\u00d6\u015e\u00dc]/.test(value) ||
  /\b(bir|ve|ile|gece|kadin|adam|yalniz|yagmurlu|isigi|sehir|sokak)\b/i.test(normalizeTurkishToken(value));

const softTranslateTurkish = (value: string) => {
  if (!hasTurkishSignal(value)) {
    return value.trim();
  }

  return value
    .toLowerCase()
    .split(/\s+/)
    .map((word) => {
      const clean = word.replace(/[.,!?]/g, "");
      const normalized = normalizeTurkishToken(clean);
      return turkishDictionary[normalized] ?? clean;
    })
    .join(" ")
    .trim();
};

const qualityPhrase = (qualityLevel: string, promptLength: PromptLength) => {
  if (qualityLevel === "ultra detailed" || promptLength === "Long") {
    return "ultra detailed, refined textures, precise composition";
  }

  if (qualityLevel === "simple" || promptLength === "Short") {
    return "clean, focused, readable composition";
  }

  return "detailed, polished, visually coherent";
};

const lengthTrim = (prompt: string, promptLength: PromptLength, enhance = false) => {
  const limits: Record<PromptLength, number> = {
    Short: enhance ? 130 : 110,
    Medium: enhance ? 190 : 165,
    Long: enhance ? 260 : 230
  };
  const words = prompt.split(/\s+/);
  const limit = limits[promptLength];
  return words.length <= limit ? prompt : `${words.slice(0, limit).join(" ")}.`;
};

const titleFromIdea = (idea: string) =>
  idea
    .split(/\s+/)
    .slice(0, 7)
    .join(" ")
    .replace(/^[a-z]/, (letter) => letter.toUpperCase()) || "Untitled prompt";

const clarifyAmbiguousAge = (value: string) => value.replace(/\bgirl\b/gi, "young woman");

const modelTipsFor = (state: PromptFormState) => {
  const ratioText = compact([state.aspectRatio, state.aspectRatioCustom]).join(", ");
  const ratio = `Use ${ratioText} as the output ratio. In Midjourney, add --ar ${state.aspectRatio}.`;
  const gpt = "For GPT Image 2, keep this as a natural-language visual brief and preserve every concrete noun from the main idea.";
  const nano = "For Nano Banana 2, emphasize subject consistency, exact scene placement and visible camera/lighting cues.";
  const grok = "For Grok Imagine, use a direct shared-template style: subject is..., place the subject in..., lighting should feel..., final image should resemble..., then one stability constraint.";
  const flux = "For FLUX, keep the prompt descriptive and avoid over-weighting; put negative prompt only if your UI supports it.";
  const sd = "For SDXL, split style, camera, lighting and negative prompt into their dedicated fields when possible.";

  if (state.targetModel === "GPT Image 2") {
    return [ratio, gpt, "Avoid vague style-only prompts; describe the subject, setting, camera behavior and texture plainly."];
  }

  if (state.targetModel === "Nano Banana 2") {
    return [ratio, nano, "Use the prompt as a compact art-direction brief with clear foreground, background and mood."];
  }

  if (state.targetModel === "Grok Imagine") {
    return [ratio, grok, "Grok handles full-sentence briefs well; avoid tag piles and keep identity, outfit silhouette, environment layout and camera framing stable."];
  }

  if (state.mode === "Minimal Illustration") {
    return [ratio, "Reduce realism keywords and keep the negative prompt focused on clutter.", sd];
  }

  if (state.mode === "Analog Film") {
    return [ratio, "Avoid overusing sharpness tags; film prompts work better with texture and imperfection.", flux];
  }

  return [ratio, flux, sd];
};

const modelStyleDirection = (state: PromptFormState) => {
  if (state.targetModel === "GPT Image 2") {
    return "sectioned natural-language image brief with concrete visible details, camera and composition, pose, outfit, environment, lighting, micro realism and mood";
  }
  if (state.targetModel === "Nano Banana 2") {
    return "reference-aware image brief, strong subject consistency, explicit unchanged identity cues, clear scene and styling changes";
  }
  if (state.targetModel === "Grok Imagine") {
    return "Grok shared-template prompt style, direct subject statement, reference preservation, environment placement, cinematic/realistic finish and stability constraint";
  }
  if (state.targetModel === "Midjourney") {
    return `compact high-impact prompt style, strong visual nouns, stylized composition, aspect ratio ${state.aspectRatio}`;
  }
  if (state.targetModel === "FLUX") {
    return "balanced descriptive prompt style, natural language, coherent scene logic, no excessive weighting";
  }
  if (state.targetModel === "SDXL") {
    return "structured tag-friendly prompt style, clear subject, environment, style, camera, lighting and texture separation";
  }

  return "general image-generation prompt style, clear subject and readable visual direction";
};

const valueOr = (value: string, fallback: string) => (value && value !== "Auto" ? value : fallback);

const explicit = (value: string) => (value && value !== "Auto" ? value : "");

const detailValue = (preset: string, custom: string) => compact([explicit(preset), custom]).join(", ");

const categoryValue = (category: string, preset: string, custom: string) =>
  compact([explicit(category) ? `${category.toLowerCase()} category` : undefined, explicit(preset), custom]).join(", ");

const explicitIdentityValue = (preset: string, custom: string) =>
  compact([preset && preset !== "Auto" && preset !== "age not emphasized" ? preset : undefined, custom]).join(", ");

const naturalList = (items: string[]) => {
  if (items.length <= 1) {
    return items[0] ?? "";
  }
  if (items.length === 2) {
    return `${items[0]} and ${items[1]}`;
  }
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
};

const finishSentence = (value: string) => {
  const cleaned = cleanText(value);
  if (!cleaned) {
    return "";
  }
  return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
};

const sanitizeUnsafeCaptureLanguage = (value: string) =>
  value
    .replace(/\bsecret unnoticed capture\b/gi, "staged candid snapshot")
    .replace(/\bhidden camera\b/gi, "observational camera style")
    .replace(/\bnon[- ]?consensual\b/gi, "consensual staged")
    .replace(/\bwithout consent\b/gi, "with clear consent")
    .replace(/\bminor\b/gi, "clearly mature subject")
    .replace(/\bunderage\b/gi, "clearly mature subject")
    .replace(/\bteen\b/gi, "clearly mature subject")
    .replace(/\bschoolgirl\b/gi, "fashion editorial subject");

const cleanPromptText = (value: string) =>
  sanitizeUnsafeCaptureLanguage(value)
    .replace(/\badult[- ]?only\b/gi, "")
    .replace(/\badult\b/gi, "")
    .replace(/\bNSFW(?:\s+Adult\s+Mode)?\b/gi, "")
    .replace(/\berotic\s*(?:21\+|\+18)\b/gi, "sensual")
    .replace(/\b(?:21\+|\+18)\s*erotic\b/gi, "sensual")
    .replace(/\berotic\s+category\b/gi, "")
    .replace(/\berotic\s+editorial\s+styling\b/gi, "sensual editorial styling")
    .replace(/\berotic\s+editorial\s+wardrobe\s+direction\b/gi, "sensual editorial wardrobe direction")
    .replace(/\berotic\s+mood\b/gi, "sensual mood")
    .replace(/\bfor GPT Image 2\b/gi, "")
    .replace(/\bfor Nano Banana 2\b/gi, "")
    .replace(/\bfor FLUX\b/gi, "")
    .replace(/\bfor Midjourney\b/gi, "")
    .replace(/\bfor SDXL\b/gi, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const wantsTurkishOutput = (_state: PromptFormState) => false;

const turkishPhraseTranslations: Array<[string, string]> = [
  ["SCENE:", "SAHNE:"],
  ["CAMERA & COMPOSITION", "KAMERA & KOMPOZİSYON"],
  ["POSE & BODY LANGUAGE", "POZ & BEDEN DİLİ"],
  ["EXPRESSION", "İFADE"],
  ["MAKEUP", "MAKYAJ"],
  ["OUTFIT", "KIYAFET"],
  ["ENVIRONMENT", "ORTAM"],
  ["LIGHTING", "IŞIK"],
  ["MICRO REALISM", "MİKRO GERÇEKÇİLİK"],
  ["MOOD", "DUYGU"],
  ["SUBJECT:", "KONU:"],
  ["ACTION / POSE:", "AKSİYON / POZ:"],
  ["LOCATION:", "MEKAN:"],
  ["COMPOSITION:", "KOMPOZİSYON:"],
  ["STYLE:", "STİL:"],
  ["LIGHTING / COLOR:", "IŞIK / RENK:"],
  ["DETAILS:", "DETAYLAR:"],
  ["EDITING RULES:", "DÜZENLEME KURALLARI:"],
  ["Create a detailed image with strong subject consistency and clear edit instructions.", "Güçlü konu tutarlılığı ve net düzenleme talimatları olan detaylı bir görsel oluştur."],
  ["If a reference image is provided, preserve the same subject identity and only change the requested visual elements.", "Referans görsel verilirse aynı konu kimliğini koru; yalnızca istenen görsel öğeleri değiştir."],
  ["change only the requested scene, pose, styling, lighting and background; keep unrelated details stable; avoid accidental text, logos or watermarks.", "yalnızca istenen sahneyi, pozu, stili, ışığı ve arka planı değiştir; ilgisiz detayları sabit tut; istenmeyen yazı, logo veya filigrandan kaçın."],
  ["ultra realistic iPhone candid photo", "ultra gerçekçi iPhone candid fotoğraf"],
  ["low quality", "düşük kalite"],
  ["slight blur", "hafif bulanıklık"],
  ["compression artifacts", "sıkıştırma izleri"],
  ["imperfect framing", "kusurlu kadraj"],
  ["raw snapshot aesthetic", "ham anlık fotoğraf estetiği"],
  ["eye-level handheld candid shot", "göz hizasında elde çekilmiş doğal candid kare"],
  ["subject not perfectly centered", "konu tam merkezde değil"],
  ["natural snapshot feel", "doğal anlık fotoğraf hissi"],
  ["natural relaxed body language", "doğal ve rahat beden dili"],
  ["natural candid expression", "doğal candid ifade"],
  ["believable gaze", "inandırıcı bakış"],
  ["not overly posed", "fazla poz verilmiş gibi değil"],
  ["skin texture and grooming should match the chosen visual style without looking overprocessed", "cilt dokusu ve bakım detayları seçilen görsel stile uysun, aşırı işlenmiş görünmesin"],
  ["selected wardrobe should be clearly visible and integrated naturally into the scene", "seçilen kıyafet net görünmeli ve sahneye doğal şekilde oturmalı"],
  ["believable everyday environment with practical objects and readable background details", "pratik nesneler ve okunabilir arka plan detayları olan inandırıcı gündelik ortam"],
  ["flat practical lighting", "düz pratik ışık"],
  ["low contrast", "düşük kontrast"],
  ["realistic indoor or outdoor exposure", "gerçekçi iç veya dış mekan pozlaması"],
  ["visible grain", "görünür gren"],
  ["washed colors", "soluk renkler"],
  ["low sharpness", "düşük keskinlik"],
  ["JPEG compression feel", "JPEG sıkıştırma hissi"],
  ["raw phone snapshot texture", "ham telefon fotoğrafı dokusu"],
  ["unplanned, candid, realistic and visually grounded", "plansız, candid, gerçekçi ve görsel olarak yere basan"],
  ["keep it staged or clearly consensual, never hidden-camera or non-consensual", "sahneyi kurgusal veya açıkça rızaya dayalı tut; gizli kamera ya da rıza dışı his verme"],
  ["Show ", "Göster: "],
  ["Set the moment in ", "Anı şu ortamda kur: "],
  ["Use ", "Kullan: "],
  ["Frame it with ", "Kadrajı şöyle kur: "],
  ["Light it with ", "Işığı şöyle ver: "],
  ["Render ", "Dokuyu şöyle işle: "],
  ["The mood should feel ", "Duygu şöyle hissedilsin: "],
  ["Add meaningful micro-details in clothing, surfaces, background objects and light behavior without clutter", "Kıyafetlerde, yüzeylerde, arka plan nesnelerinde ve ışık davranışında kalabalık yaratmadan anlamlı mikro detaylar ekle"],
  ["Keep the direction restrained, natural and not over-staged", "Yönlendirmeyi ölçülü, doğal ve fazla sahnelenmemiş tut"],
  ["Make it specific, visually directed and free of generic stock-photo feeling", "Bunu spesifik, görsel olarak yönlendirilmiş ve jenerik stok fotoğraf hissinden uzak yap"],
  ["human-only meme image", "yalnızca insan odaklı meme görseli"],
  ["as the main subject", "ana konu olarak"],
  ["with frozen disbelief", "donup kalmış inanamama ifadesiyle"],
  ["with fake confidence", "sahte özgüvenle"],
  ["with silent panic", "sessiz panikle"],
  ["with exaggerated confusion", "abartılı kafa karışıklığıyla"],
  ["with dead inside stare", "içi ölmüş bakışla"],
  ["with awkward forced smile", "garip zoraki gülümsemeyle"],
  ["with dramatic betrayal", "dramatik ihanete uğramış ifadeyle"],
  ["with suspicious squint", "şüpheli kısık bakışla"],
  ["with existential crisis expression", "varoluşsal kriz ifadesiyle"],
  ["exaggerated but readable body language", "abartılı ama okunabilir beden dili"],
  ["the comedy comes from the human reaction, not from a non-human character", "komedi insanın verdiği reaksiyondan doğar, insan dışı bir karakterden değil"],
  ["intentionally awkward framing", "bilinçli şekilde garip kadraj"],
  ["visible everyday clutter", "görünür gündelik dağınıklık"],
  ["slightly bad timing", "hafif yanlış zamanlama hissi"],
  ["absurd internet meme humor", "absürt internet meme mizahı"],
  ["realistic snapshot logic", "gerçekçi anlık fotoğraf mantığı"],
  ["clear meme potential", "net meme potansiyeli"],
  ["visually understandable joke", "görsel olarak anlaşılır şaka"],
  ["make the joke instantly understandable without adding text inside the image", "görselin içine yazı eklemeden şakayı hemen anlaşılır yap"],
  ["non-human main character", "insan dışı ana karakter"],
  ["animal main character", "hayvan ana karakter"],
  ["robot main character", "robot ana karakter"],
  ["object as character", "nesnenin karakter gibi davranması"],
  ["talking food", "konuşan yiyecek"],
  ["cartoon mascot", "çizgi maskot"],
  ["perfect studio lighting", "kusursuz stüdyo ışığı"],
  ["polished commercial look", "parlak reklam görünümü"],
  ["beauty retouching", "güzellik rötuşu"],
  ["ultra clean image", "aşırı temiz görüntü"],
  ["elegant composition", "fazla şık kompozisyon"],
  ["serious fashion editorial", "ciddi moda editorial havası"],
  ["premium luxury campaign", "premium lüks kampanya"],
  ["clean corporate stock photo", "temiz kurumsal stok fotoğraf"],
  ["watermark", "filigran"],
  ["logo", "logo"],
  ["old Facebook upload", "eski Facebook yüklemesi"],
  ["early 2010s Facebook upload", "erken 2010'lar Facebook yüklemesi"],
  ["low-resolution WhatsApp image", "düşük çözünürlüklü WhatsApp görseli"],
  ["badly cropped phone photo", "kötü kırpılmış telefon fotoğrafı"],
  ["harsh flash snapshot", "sert flaşlı anlık fotoğraf"],
  ["awkward zoomed-in reaction shot", "garip yakınlaştırılmış reaksiyon karesi"],
  ["Turkish internet meme", "Türk internet meme'i"],
  ["relatable reaction meme", "relatable reaksiyon meme'i"],
  ["cursed low-quality meme", "lanetli düşük kaliteli meme estetiği"],
  ["awkward stock photo parody", "garip stok fotoğraf parodisi"],
  ["absurd everyday realism", "absürt gündelik gerçekçilik"],
  ["WhatsApp forward meme aesthetic", "WhatsApp iletilmiş meme estetiği"],
  ["fake documentary still", "sahte belgesel karesi"],
  ["deadpan comedy", "deadpan komedi"],
  ["chaotic family group energy", "kaotik aile grubu enerjisi"],
  ["Keep the image itself readable without relying on embedded text; use the caption idea outside the image if needed.", "Görselin kendisi, içine yazı gömmeye ihtiyaç duymadan okunabilir olsun; gerekirse caption fikrini görsel dışında kullan."],
  ["Low quality, bad crop, flash, compression and awkward zoom are intentional in this meme mode.", "Bu meme modunda düşük kalite, kötü kırpma, flaş, sıkıştırma ve garip zoom bilinçli estetik tercihidir."],
  ["For GPT Image 2, keep this as a natural-language visual brief and preserve every concrete noun from the main idea.", "GPT Image 2 için bunu doğal dilli bir görsel brief olarak tut ve ana fikirdeki her somut öğeyi koru."],
  ["For Nano Banana 2, emphasize subject consistency, exact scene placement and visible camera/lighting cues.", "Nano Banana 2 için konu tutarlılığını, net sahne yerleşimini ve görünür kamera/ışık ipuçlarını vurgula."],
  ["For FLUX, keep the prompt descriptive and avoid over-weighting; put negative prompt only if your UI supports it.", "FLUX için promptu açıklayıcı tut ve aşırı ağırlıklandırmadan kaçın; negative promptu sadece arayüz destekliyorsa kullan."],
  ["For SDXL, split style, camera, lighting and negative prompt into their dedicated fields when possible.", "SDXL için mümkünse stil, kamera, ışık ve negative promptu kendi alanlarına ayır."],
  ["Avoid vague style-only prompts; describe the subject, setting, camera behavior and texture plainly.", "Belirsiz ve sadece stil yazan promptlardan kaçın; konuyu, ortamı, kamera davranışını ve dokuyu açıkça tarif et."],
  ["Use the prompt as a compact art-direction brief with clear foreground, background and mood.", "Promptu net ön plan, arka plan ve duygu içeren kompakt bir art-direction brief olarak kullan."],
  ["Reduce realism keywords and keep the negative prompt focused on clutter.", "Gerçekçilik kelimelerini azalt ve negative promptu kalabalık/dağınıklık engeline odakla."],
  ["Avoid overusing sharpness tags; film prompts work better with texture and imperfection.", "Keskinlik etiketlerini abartma; film promptları doku ve kusurla daha iyi çalışır."],
  ["Hard safety flags were detected, so the prompt was redirected away from minor, hidden-camera, non-consensual, or private-space violation cues.", "Sert güvenlik işaretleri algılandı; prompt reşit olmayan, gizli kamera, rıza dışı veya özel alan ihlali çağrışımlarından uzaklaştırıldı."]
];

const turkishRegexTranslations: Array<[RegExp, string]> = [
  [/\ba young woman\b/gi, "genç bir kadın"],
  [/\byoung woman\b/gi, "genç kadın"],
  [/\ba woman\b/gi, "bir kadın"],
  [/\bwoman\b/gi, "kadın"],
  [/\ba man\b/gi, "bir erkek"],
  [/\bman\b/gi, "erkek"],
  [/\bmiddle-aged look\b/gi, "orta yaş görünümü"],
  [/\bmature subject\b/gi, "olgun görünen konu"],
  [/\bage not emphasized\b/gi, "yaş vurgulanmıyor"],
  [/\bstudent\b/gi, "öğrenci"],
  [/\boffice worker\b/gi, "ofis çalışanı"],
  [/\bfashion model\b/gi, "moda modeli"],
  [/\bordinary local person\b/gi, "gündelik yerel kişi"],
  [/\baverage build\b/gi, "ortalama vücut yapısı"],
  [/\bslim build\b/gi, "ince vücut yapısı"],
  [/\bathletic build\b/gi, "atletik vücut yapısı"],
  [/\bsoft natural build\b/gi, "yumuşak doğal vücut yapısı"],
  [/\blong dark hair\b/gi, "uzun koyu saç"],
  [/\bshort dark hair\b/gi, "kısa koyu saç"],
  [/\bwavy hair\b/gi, "dalgalı saç"],
  [/\bcurly hair\b/gi, "kıvırcık saç"],
  [/\btied-back hair\b/gi, "toplanmış saç"],
  [/\bneutral expression\b/gi, "nötr ifade"],
  [/\btired expression\b/gi, "yorgun ifade"],
  [/\bdirect serious gaze\b/gi, "doğrudan ciddi bakış"],
  [/\bconfident smirk\b/gi, "özgüvenli yarım gülüş"],
  [/\bhalf-lidded gaze\b/gi, "yarı kapalı gözlerle bakış"],
  [/\bsoft light\b/gi, "yumuşak ışık"],
  [/\bharsh flash\b/gi, "sert flaş"],
  [/\bgolden hour\b/gi, "altın saat ışığı"],
  [/\bneon light\b/gi, "neon ışık"],
  [/\bcandle light\b/gi, "mum ışığı"],
  [/\bovercast\b/gi, "kapalı hava ışığı"],
  [/\bflat fluorescent light(?:ing)?\b/gi, "düz floresan ışık"],
  [/\bwindow light\b/gi, "pencere ışığı"],
  [/\bclose-up\b/gi, "yakın plan"],
  [/\bmedium close-up\b/gi, "orta yakın plan"],
  [/\bmedium shot\b/gi, "orta plan"],
  [/\bwide shot\b/gi, "geniş plan"],
  [/\blow angle\b/gi, "alçak açı"],
  [/\btop view\b/gi, "üstten görünüm"],
  [/\bwide angle\b/gi, "geniş açı"],
  [/\bphone wide lens\b/gi, "telefon geniş açısı"],
  [/\bsoft focus\b/gi, "yumuşak fokus"],
  [/\bcompressed JPEG texture\b/gi, "sıkıştırılmış JPEG dokusu"],
  [/\b35mm film grain\b/gi, "35mm film greni"],
  [/\bsurveillance feed noise\b/gi, "güvenlik kamerası yayın gürültüsü"],
  [/\bclean, focused, readable composition\b/gi, "temiz, odaklı, okunabilir kompozisyon"],
  [/\bdetailed, polished, visually coherent\b/gi, "detaylı, özenli, görsel olarak tutarlı"],
  [/\bcohesive colors with natural contrast\b/gi, "doğal kontrastlı tutarlı renkler"],
  [/\ba believable environment that supports the subject\b/gi, "konuyu destekleyen inandırıcı bir ortam"],
  [/\bclear focal point\b/gi, "net odak noktası"],
  [/\bclear camera setup\b/gi, "net kamera kurulumu"],
  [/\bnatural, coherent lighting\b/gi, "doğal ve tutarlı ışık"],
  [/\brealistic surface detail\b/gi, "gerçekçi yüzey detayı"],
  [/\bintentional, grounded and visually readable\b/gi, "niyetli, yere basan ve görsel olarak okunabilir"],
  [/\bblurry\b/gi, "bulanık"],
  [/\bdistorted anatomy\b/gi, "bozuk anatomi"],
  [/\bextra fingers\b/gi, "fazladan parmak"],
  [/\bbad hands\b/gi, "kötü eller"],
  [/\boverprocessed\b/gi, "aşırı işlenmiş"],
  [/\bplastic skin\b/gi, "plastik cilt"],
  [/\blow-end packaging\b/gi, "ucuz ambalaj"],
  [/\bmessy composition\b/gi, "dağınık kompozisyon"],
  [/\bmodern smartphone HDR\b/gi, "modern akıllı telefon HDR görünümü"],
  [/\bultra sharp studio photo\b/gi, "aşırı keskin stüdyo fotoğrafı"],
  [/\bcinematic color grading\b/gi, "sinematik renk düzenleme"],
  [/\bglossy retouching\b/gi, "parlak rötuş"],
  [/\btext\b/gi, "yazı"],
  [/Use (.+?) as the output ratio\. In Midjourney, add --ar (.+?)\./gi, "Çıktı oranı olarak $1 kullan. Midjourney'de --ar $2 ekle."],
  [/\bgeneral image-generation prompt style\b/gi, "genel görsel üretim prompt stili"],
  [/\bclear subject and readable visual direction\b/gi, "net konu ve okunabilir görsel yönlendirme"],
  [/\bsectioned natural-language image brief\b/gi, "bölümlere ayrılmış doğal dilli görsel brief"],
  [/\bconcrete visible details\b/gi, "somut görünür detaylar"],
  [/\bcamera and composition\b/gi, "kamera ve kompozisyon"],
  [/\bpose, outfit, environment, lighting, micro realism and mood\b/gi, "poz, kıyafet, ortam, ışık, mikro gerçekçilik ve duygu"],
  [/\breference-aware image brief\b/gi, "referans görsele duyarlı görsel brief"],
  [/\bstrong subject consistency\b/gi, "güçlü konu tutarlılığı"],
  [/\bexplicit unchanged identity cues\b/gi, "değişmeyecek kimlik ipuçları"],
  [/\bclear scene and styling changes\b/gi, "net sahne ve stil değişiklikleri"],
  [/\bbalanced descriptive prompt style\b/gi, "dengeli açıklayıcı prompt stili"],
  [/\bnatural language\b/gi, "doğal dil"],
  [/\bcoherent scene logic\b/gi, "tutarlı sahne mantığı"],
  [/\bno excessive weighting\b/gi, "aşırı ağırlıklandırma yok"]
  ,
  [/\bPhotorealistic\b/gi, "fotogerçekçi"],
  [/\bCinematic\b/gi, "sinematik"],
  [/\bFashion Editorial\b/gi, "moda editorial"],
  [/\bAnalog Film\b/gi, "analog film"],
  [/\bDark Moody\b/gi, "karanlık ve atmosferik"],
  [/\bMinimal Illustration\b/gi, "minimal illüstrasyon"],
  [/\bProduct Photography\b/gi, "ürün fotoğrafçılığı"],
  [/\bSurreal\b/gi, "sürreal"],
  [/\bTurkish\b/gi, "Türk"],
  [/\bIstanbul\b/gi, "İstanbul"],
  [/\blonely\b/gi, "yalnız"],
  [/\brainy\b/gi, "yağmurlu"],
  [/\bwalking\b/gi, "yürüyen"],
  [/\bnight\b/gi, "gece"],
  [/\bdaytime\b/gi, "gündüz"],
  [/\bevening\b/gi, "akşam"],
  [/\bnostalgic\b/gi, "nostaljik"],
  [/\bdreamlike\b/gi, "rüya gibi"],
  [/\bexpensive\b/gi, "pahalı hissiyatlı"],
  [/\bluxury\b/gi, "lüks"],
  [/\braw\b/gi, "ham"],
  [/\bcandid\b/gi, "doğal candid"],
  [/\bdocumentary realism\b/gi, "belgesel gerçekçiliği"],
  [/\bnatural skin texture\b/gi, "doğal cilt dokusu"],
  [/\breal-world camera behavior\b/gi, "gerçek dünya kamera davranışı"],
  [/\bbelievable proportions\b/gi, "inandırıcı oranlar"],
  [/\bcinematic composition\b/gi, "sinematik kompozisyon"],
  [/\blayered atmosphere\b/gi, "katmanlı atmosfer"],
  [/\bcontrolled depth of field\b/gi, "kontrollü alan derinliği"],
  [/\bexpressive shadows\b/gi, "ifadeli gölgeler"],
  [/\beditorial styling\b/gi, "editorial stil"],
  [/\bpolished wardrobe detail\b/gi, "özenli kıyafet detayı"],
  [/\bconfident pose direction\b/gi, "özgüvenli poz yönlendirmesi"],
  [/\bpremium magazine finish\b/gi, "premium dergi bitişi"],
  [/\bimperfect framing\b/gi, "kusurlu kadraj"],
  [/\bsubtle flash falloff\b/gi, "hafif flaş düşüşü"],
  [/\blow-key contrast\b/gi, "low-key kontrast"],
  [/\bdeep shadows\b/gi, "derin gölgeler"],
  [/\bmuted tones\b/gi, "kısık tonlar"],
  [/\bquiet tension\b/gi, "sessiz gerilim"],
  [/\bclean linework\b/gi, "temiz çizgi işi"],
  [/\bsimple iconic shapes\b/gi, "basit ikonik şekiller"],
  [/\bclear silhouette\b/gi, "net silüet"],
  [/\breduced detail\b/gi, "azaltılmış detay"],
  [/\bpremium product staging\b/gi, "premium ürün sahneleme"],
  [/\bsharp commercial detail\b/gi, "keskin ticari detay"],
  [/\bcontrolled reflections\b/gi, "kontrollü yansımalar"],
  [/\bclean background\b/gi, "temiz arka plan"],
  [/\bdreamlike visual logic\b/gi, "rüya gibi görsel mantık"],
  [/\bunexpected scale shifts\b/gi, "beklenmedik ölçek kaymaları"],
  [/\bpoetic symbolism\b/gi, "şiirsel sembolizm"],
  [/\bstrange but coherent details\b/gi, "garip ama tutarlı detaylar"],
  [/\bcustom contemporary visual style\b/gi, "özel çağdaş görsel stil"],
  [/\bclear art direction\b/gi, "net art direction"],
  [/\bcohesive visual language\b/gi, "tutarlı görsel dil"],
  [/\bwell-defined composition\b/gi, "iyi tanımlanmış kompozisyon"],
  [/\bintentional finish\b/gi, "bilinçli bitiş"],
  [/\bcheap hotel room\b/gi, "ucuz otel odası"],
  [/\bmessy bedroom\b/gi, "dağınık yatak odası"],
  [/\bschool corridor\b/gi, "okul koridoru"],
  [/\btiered lecture hall\b/gi, "kademeli amfi sınıf"],
  [/\bsmall Turkish apartment kitchen\b/gi, "küçük Türk apartman mutfağı"],
  [/\bold office room\b/gi, "eski ofis odası"],
  [/\bschool classroom\b/gi, "okul sınıfı"],
  [/\bfamily living room\b/gi, "aile oturma odası"],
  [/\bsupermarket checkout\b/gi, "market kasası"],
  [/\bgovernment office waiting room\b/gi, "devlet dairesi bekleme alanı"],
  [/\bfluorescent-lit corridor\b/gi, "floresan aydınlatmalı koridor"],
  [/\bunpolished everyday colors\b/gi, "cilasız gündelik renkler"],
  [/\babsurd, funny, exaggerated\b/gi, "absürt, komik, abartılı"],
  [/\blow-resolution compression\b/gi, "düşük çözünürlüklü sıkıştırma"],
  [/\bawkward crop\b/gi, "garip kırpma"],
  [/\bimperfect snapshot texture\b/gi, "kusurlu anlık fotoğraf dokusu"],
  [/\binternet meme visual prompt\b/gi, "internet meme görsel promptu"]
];

const toTurkishPromptText = (value: string) => {
  let translated = value;

  turkishPhraseTranslations.forEach(([from, to]) => {
    translated = translated.split(from).join(to);
  });
  turkishRegexTranslations.forEach(([pattern, replacement]) => {
    translated = translated.replace(pattern, replacement);
  });

  return translated
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

const outputText = (state: PromptFormState, value: string) =>
  wantsTurkishOutput(state) ? toTurkishPromptText(value) : value;

const outputList = (state: PromptFormState, values: string[]) => values.map((value) => outputText(state, value));

const completeIdea = (idea: string, analysis: ReturnType<typeof analyzeUserIntent>) => {
  if (idea.split(/\s+/).length > 8) {
    return idea;
  }

  if (analysis.visualMedium.includes("social media")) {
    return `${idea}, interpreted as a believable early social-media memory with casual human detail and imperfect consumer-camera texture`;
  }
  if (analysis.visualMedium.includes("surveillance")) {
    return `${idea}, interpreted as a fixed observational camera still with a detached, unposed moment`;
  }
  if (analysis.visualMedium.includes("campaign")) {
    return `${idea}, expanded into a premium advertising image with refined materials, controlled reflections and clean product hierarchy`;
  }
  if (analysis.aestheticDirection.includes("liminal")) {
    return `${idea}, expanded into an empty architectural scene with quiet unease, institutional details and grounded realism`;
  }
  if (analysis.emotionalTone.includes("nostalgic")) {
    return `${idea}, expanded into a specific nostalgic moment with lived-in details, period color and ordinary atmosphere`;
  }

  return `${idea}, expanded into a specific visual moment with a clear subject, believable environment and intentional mood`;
};

const defaultIdeaFor = (state: PromptFormState) => {
  if (state.ideaType === "Portrait") {
    return "a realistic portrait subject in a lived-in interior";
  }
  if (state.ideaType === "Fashion Editorial") {
    return "a fashion editorial portrait in a controlled studio setting";
  }
  if (state.ideaType === "Product Photography") {
    return "a premium product campaign image with a clear hero object";
  }
  if (state.ideaType === "Documentary") {
    return "a documentary-style everyday human moment in a real location";
  }
  if (state.ideaType === "Surreal / Absurd") {
    return "a surreal but believable visual moment with one clear subject";
  }
  if (state.ideaType === "Realistic Scene") {
    return "a realistic everyday scene with one clear human subject";
  }

  return "a cinematic human subject in a believable environment";
};

const cleanText = (value: string) =>
  sanitizeUnsafeCaptureLanguage(value)
    .replace(/\badult[- ]?only\b/gi, "")
    .replace(/\badult\b/gi, "")
    .replace(/\bfor GPT Image 2\b/gi, "")
    .replace(/\bfor Nano Banana 2\b/gi, "")
    .replace(/\bfor FLUX\b/gi, "")
    .replace(/\bfor Midjourney\b/gi, "")
    .replace(/\bfor SDXL\b/gi, "")
    .replace(/\bstyle mode:\s*/gi, "")
    .replace(/\bVisual medium:\s*/gi, "")
    .replace(/\bSubject:\s*/gi, "")
    .replace(/\bCamera:\s*/gi, "")
    .replace(/\bComposition:\s*/gi, "")
    .replace(/\bLighting and color:\s*/gi, "")
    .replace(/\bTexture and quality:\s*/gi, "")
    .replace(/\bMood:\s*/gi, "")
    .replace(/\s+/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/,\s*\./g, ".")
    .replace(/\.,/g, ",")
    .trim();

const ageDetail = (state: PromptFormState) => {
  if (state.agePresentation === "Auto" || state.agePresentation === "mature subject" || state.agePresentation === "age not emphasized") {
    return state.agePresentationCustom;
  }
  return compact([state.agePresentation, state.agePresentationCustom]).join(", ");
};

const referenceInstruction = (state: PromptFormState) => {
  if (
    !state.preserveReferenceIdentity ||
    (state.targetModel !== "GPT Image 2" && state.targetModel !== "Nano Banana 2" && state.targetModel !== "Grok Imagine")
  ) {
    return "";
  }

  return "When using a reference image, preserve the exact same person. Do not describe or change ethnicity, face shape, facial structure, nose, eyes, brows, lips, skin tone, skin texture, hair color, hair texture, body type, age presentation, proportions, scars, marks, tattoos, or distinctive physical traits; only change the requested clothing, accessories, pose, expression, scene, lighting, camera, and background.";
};

const identityIsLocked = (state: PromptFormState) =>
  state.preserveReferenceIdentity &&
  (state.targetModel === "GPT Image 2" || state.targetModel === "Nano Banana 2" || state.targetModel === "Grok Imagine");

const pickRandomSeed = (currentIdea: string) => {
  const normalizedCurrent = currentIdea.trim().toLowerCase();
  const proceduralSeed = (): RandomSeed => {
    const subject = pick(proceduralRandomSubjects);
    const environment = pick(proceduralRandomEnvironments);
    const mode = pick<PromptMode>([
      "Photorealistic",
      "Cinematic",
      "Fashion Editorial",
      "Analog Film",
      "Dark Moody",
      "Product Photography",
      "Surreal",
      "Minimal Illustration"
    ]);

    return {
      idea: `${subject} in ${environment}`,
      subjectDetails: `${subject}, clear visual focus, specific textures and readable silhouette`,
      environment,
      mood: pick(proceduralRandomMoods),
      colorPalette: pick(proceduralRandomPalettes),
      lighting: pick(["soft light", "golden hour", "neon light", "window light", "low-key side light", "flat fluorescent light"]),
      cameraAngle: pick(["close-up", "medium shot", "wide shot", "low angle", "eye-level candid shot"]),
      lens: pick(["35mm", "50mm", "85mm", "wide angle", "macro"]),
      mode
    };
  };
  const source = Math.random() > 0.35 ? broadRandomArchive : randomSeeds;
  let seed = Math.random() > 0.45 ? proceduralSeed() : pick(source);

  for (let index = 0; index < 8 && seed.idea.toLowerCase() === normalizedCurrent; index += 1) {
    seed = Math.random() > 0.45 ? proceduralSeed() : pick(source);
  }

  return seed;
};

const nonMemeIdeaTypes: IdeaType[] = [
  "Realistic Scene",
  "Portrait",
  "Cinematic Scene",
  "Product Photography",
  "Fashion Editorial",
  "Documentary",
  "Surreal / Absurd"
];

const richIdeaSeedsByType: Partial<Record<IdeaType, RandomSeed[]>> = {
  "Realistic Scene": [
    {
      idea: "a candid iPhone moment in a small apartment hallway after midnight",
      subjectDetails: "a believable person caught in an ordinary private-but-staged everyday pause",
      environment: "narrow apartment hallway, shoes near the door, dim ceiling bulb, lived-in domestic details",
      mood: "raw, unpolished, intimate but safe",
      colorPalette: "warm yellow light, muted walls, soft phone-camera shadows",
      lighting: "mixed indoor lighting",
      cameraAngle: "handheld phone snapshot angle",
      lens: "phone wide lens",
      mode: "Candid iPhone Realism"
    },
    {
      idea: "a tired commuter waiting under fluorescent lights at a late-night bus stop",
      subjectDetails: "one ordinary person with natural body language and a slightly distracted expression",
      environment: "wet pavement, plastic bus shelter, dim street signs, empty road in the background",
      mood: "lonely, documentary, quietly cinematic",
      colorPalette: "greenish fluorescent, wet asphalt gray, sodium orange",
      lighting: "flat fluorescent light",
      cameraAngle: "eye-level candid shot",
      lens: "35mm",
      mode: "Photorealistic"
    }
  ],
  Portrait: [
    {
      idea: "close portrait of a young subject in soft window light inside a modest bedroom",
      subjectDetails: "a clearly visible face with natural skin texture, relaxed expression and believable posture",
      environment: "plain curtains, slightly messy dresser, soft daylight from one side",
      mood: "quiet, personal, emotionally readable",
      colorPalette: "soft beige, muted blue, natural skin tones",
      lighting: "window light",
      cameraAngle: "medium close-up",
      lens: "85mm",
      mode: "Photorealistic"
    },
    {
      idea: "editorial portrait of a confident model against a simple colored wall",
      subjectDetails: "controlled gaze, clean facial detail, intentional pose and wardrobe silhouette",
      environment: "minimal studio corner with a single prop and clean negative space",
      mood: "poised, elegant, modern",
      colorPalette: "warm neutral, deep charcoal, subtle accent color",
      lighting: "softbox studio light",
      cameraAngle: "three-quarter portrait angle",
      lens: "85mm",
      mode: "Fashion Editorial"
    }
  ],
  "Cinematic Scene": [
    {
      idea: "a lonely figure crossing an empty metro platform after rain",
      subjectDetails: "small human figure placed in a wide atmospheric frame",
      environment: "wet floor reflections, empty benches, late-night signs, tunnel darkness",
      mood: "melancholic, suspenseful, cinematic",
      colorPalette: "deep teal, sodium orange, black shadows",
      lighting: "low-key cinematic side light",
      cameraAngle: "wide environmental portrait angle",
      lens: "35mm",
      mode: "Cinematic"
    },
    {
      idea: "a dramatic pause in a cheap hotel room before an important decision",
      subjectDetails: "one person standing still with tense shoulders and readable emotion",
      environment: "thin curtains, rumpled bed, old lamp, narrow room, rain on window",
      mood: "tense, intimate, story-driven",
      colorPalette: "dirty amber, faded green, deep shadow",
      lighting: "low-key side light",
      cameraAngle: "medium shot",
      lens: "50mm",
      mode: "Cinematic"
    }
  ],
  "Product Photography": [
    {
      idea: "expensive perfume bottle on wet black acrylic with controlled reflections",
      subjectDetails: "premium fragrance bottle as the clear hero subject",
      environment: "glossy black surface, faint mist, refined background gradient, precise highlights",
      mood: "luxury, sensual, polished",
      colorPalette: "black, champagne gold, smoky amber",
      lighting: "large softbox wraparound light",
      cameraAngle: "product hero angle",
      lens: "product macro lens",
      mode: "Product Photography"
    },
    {
      idea: "minimal skincare product campaign on a pale stone surface",
      subjectDetails: "clean product packaging with readable shape and premium material feel",
      environment: "stone plinth, soft shadow, water droplets, controlled studio set",
      mood: "fresh, elegant, high-end",
      colorPalette: "porcelain white, sage green, soft gray",
      lighting: "softbox studio light",
      cameraAngle: "macro detail angle",
      lens: "macro",
      mode: "Product Photography"
    }
  ],
  "Fashion Editorial": [
    {
      idea: "street-style fashion editorial with a model under direct flash at night",
      subjectDetails: "styled model with clear outfit silhouette and confident camera-facing pose",
      environment: "city sidewalk, parked cars, storefront glass, paparazzi-like flash spill",
      mood: "bold, urban, expensive, spontaneous",
      colorPalette: "black fabric, chrome highlights, red signage",
      lighting: "direct on-camera flash",
      cameraAngle: "street-style paparazzi flash photo",
      lens: "50mm",
      mode: "Fashion Editorial"
    },
    {
      idea: "clean studio fashion portrait with sculptural clothing and controlled posture",
      subjectDetails: "model with strong silhouette, refined styling and deliberate hand placement",
      environment: "neutral studio wall, clean floor, minimal prop, soft shadow",
      mood: "elegant, precise, editorial",
      colorPalette: "ivory, graphite, muted burgundy",
      lighting: "high-key fashion studio light",
      cameraAngle: "editorial three-quarter body angle",
      lens: "85mm",
      mode: "Fashion Editorial"
    }
  ],
  Documentary: [
    {
      idea: "documentary street portrait of a shop worker closing at night",
      subjectDetails: "ordinary worker with tired posture and authentic expression",
      environment: "small storefront, metal shutters, warm interior light, sidewalk clutter",
      mood: "honest, grounded, human",
      colorPalette: "warm tungsten, concrete gray, faded signage",
      lighting: "streetlamp light",
      cameraAngle: "shoulder-level documentary angle",
      lens: "35mm",
      mode: "Photorealistic"
    },
    {
      idea: "family dinner table after everyone has gone quiet",
      subjectDetails: "small group of people with subtle tension and natural gestures",
      environment: "ordinary dining room, half-empty plates, tea glasses, mismatched chairs",
      mood: "awkward, realistic, quietly funny",
      colorPalette: "warm household light, brown wood, faded fabric",
      lighting: "mixed indoor lighting",
      cameraAngle: "medium shot",
      lens: "35mm",
      mode: "Candid iPhone Realism"
    }
  ],
  "Surreal / Absurd": [
    {
      idea: "a person calmly ironing clothes in the middle of a flooded office",
      subjectDetails: "ordinary human figure behaving normally inside an impossible scene",
      environment: "office desks half-submerged in water, floating papers, fluorescent ceiling lights",
      mood: "absurd, deadpan, dreamlike",
      colorPalette: "pale cyan, wet gray, office beige",
      lighting: "flat fluorescent light",
      cameraAngle: "wide shot",
      lens: "wide angle",
      mode: "Surreal"
    },
    {
      idea: "a formal portrait where the room appears slightly too large for the person",
      subjectDetails: "single subject holding still with calm expression in a subtly impossible interior",
      environment: "oversized chair, tall doorframe, long empty wall, strange but realistic proportions",
      mood: "uncanny, quiet, poetic",
      colorPalette: "dusty pink, muted green, soft gray",
      lighting: "soft light",
      cameraAngle: "medium shot",
      lens: "50mm",
      mode: "Surreal"
    }
  ]
};

const coherentRandomProfiles = [
  {
    ideaTypes: ["Realistic Scene", "Documentary", "Portrait"] as IdeaType[],
    mode: "Photorealistic" as PromptMode,
    visualMediumPreset: "documentary editorial photo",
    poseCategory: "Candid",
    clothingCategory: "Street",
    lighting: "soft cloudy window light",
    cameraAngle: "eye-level candid shot",
    lens: "35mm",
    devicePreset: "modern smartphone camera",
    colorGradePreset: "raw documentary color",
    texturePreset: "natural skin texture",
    wardrobePreset: "documentary streetwear"
  },
  {
    ideaTypes: ["Realistic Scene", "Documentary", "Portrait"] as IdeaType[],
    mode: "Candid iPhone Realism" as PromptMode,
    visualMediumPreset: "ultra realistic iPhone candid photo",
    poseCategory: "Candid",
    clothingCategory: "Home",
    lighting: "cheap phone auto exposure",
    cameraAngle: "handheld phone snapshot angle",
    lens: "phone wide lens",
    devicePreset: "modern smartphone camera",
    colorGradePreset: "raw documentary color",
    texturePreset: "compressed JPEG texture",
    wardrobePreset: "raw everyday styling"
  },
  {
    ideaTypes: ["Cinematic Scene"] as IdeaType[],
    mode: "Cinematic" as PromptMode,
    visualMediumPreset: "cinematic production still",
    poseCategory: "Cinematic",
    clothingCategory: "Street",
    lighting: "low-key cinematic side light",
    cameraAngle: "wide environmental portrait angle",
    lens: "35mm",
    devicePreset: "mirrorless full-frame camera",
    colorGradePreset: "teal and orange cinema grade",
    texturePreset: "35mm film grain",
    wardrobePreset: "dark editorial styling"
  },
  {
    ideaTypes: ["Fashion Editorial", "Portrait"] as IdeaType[],
    mode: "Fashion Editorial" as PromptMode,
    visualMediumPreset: "fashion magazine editorial",
    poseCategory: "Fashion",
    clothingCategory: "Chic",
    lighting: "high-key fashion studio light",
    cameraAngle: "editorial three-quarter body angle",
    lens: "85mm",
    devicePreset: "medium format fashion camera",
    colorGradePreset: "soft editorial neutral grade",
    texturePreset: "fabric weave detail",
    wardrobePreset: "studio fashion test styling"
  },
  {
    ideaTypes: ["Product Photography"] as IdeaType[],
    mode: "Product Photography" as PromptMode,
    visualMediumPreset: "luxury fragrance campaign",
    poseCategory: "Portrait",
    clothingCategory: "Formal",
    lighting: "large softbox wraparound light",
    cameraAngle: "product hero angle",
    lens: "product macro lens",
    devicePreset: "studio product camera",
    colorGradePreset: "luxury black and gold palette",
    texturePreset: "glossy liquid reflection",
    wardrobePreset: "luxury fragrance campaign styling"
  },
  {
    ideaTypes: ["Surreal / Absurd"] as IdeaType[],
    mode: "Surreal" as PromptMode,
    visualMediumPreset: "surreal studio photograph",
    poseCategory: "Cinematic",
    clothingCategory: "Retro",
    lighting: "colored gel studio light",
    cameraAngle: "diagonal cinematic angle",
    lens: "wide angle",
    devicePreset: "mirrorless full-frame camera",
    colorGradePreset: "dirty pastel phone-camera colors",
    texturePreset: "soft lens bloom",
    wardrobePreset: "soft romantic styling"
  },
  {
    ideaTypes: ["Realistic Scene", "Portrait"] as IdeaType[],
    mode: "Analog Film" as PromptMode,
    visualMediumPreset: "disposable camera party photo",
    poseCategory: "Candid",
    clothingCategory: "Retro",
    lighting: "direct on-camera flash",
    cameraAngle: "slightly off-center snapshot angle",
    lens: "old compact camera lens",
    devicePreset: "35mm point-and-shoot camera",
    colorGradePreset: "overexposed flash washout",
    texturePreset: "film dust and scratches",
    wardrobePreset: "old family-photo styling"
  }
];

const lockedSectionFields: Record<LockSection, Array<keyof PromptFormState>> = {
  core: [
    "idea",
    "ideaType",
    "targetModel",
    "targetModelCustom",
    "preserveReferenceIdentity",
    "mode",
    "customStyle",
    "memeCategory",
    "lockPromptMode"
  ],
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
  scene: [
    "environment",
    "placePreset",
    "placeCustom",
    "backgroundPreset",
    "backgroundCustom",
    "sceneDetailPreset",
    "sceneDetailCustom",
    "eraPreset",
    "eraCustom"
  ],
  camera: [
    "cameraAngle",
    "cameraAngleCustom",
    "lighting",
    "lightingCustom",
    "lens",
    "lensCustom",
    "visualMediumPreset",
    "visualMediumCustom",
    "framingPreset",
    "framingCustom",
    "devicePreset",
    "deviceCustom"
  ],
  finish: [
    "styleIntensity",
    "styleIntensityCustom",
    "aspectRatio",
    "aspectRatioCustom",
    "qualityLevel",
    "qualityLevelCustom",
    "promptLength",
    "mood",
    "colorPalette",
    "colorGradePreset",
    "colorGradeCustom",
    "texturePreset",
    "textureCustom"
  ],
  advanced: ["negativePrompt", "extraInstructions"]
};

const applyRandomLocks = (previous: PromptFormState, next: PromptFormState): PromptFormState => {
  const locked = { ...next };

  (Object.keys(previous.lockedSections) as LockSection[]).forEach((section) => {
    if (!previous.lockedSections[section]) {
      return;
    }

    lockedSectionFields[section].forEach((field) => {
      (locked as Record<keyof PromptFormState, PromptFormState[keyof PromptFormState]>)[field] = previous[field];
    });
  });

  if (previous.lockPromptMode || previous.lockedSections.core) {
    locked.mode = previous.mode;
    locked.customStyle = previous.customStyle;
  }

  locked.lockedSections = previous.lockedSections;
  locked.lockPromptMode = previous.lockPromptMode;

  return locked;
};

const nonHumanMemeSubjectPattern =
  /\b(cat|dog|bird|pigeon|fish|goldfish|animal|robot|android|monster|alien|creature|dragon|ghost|zombie|printer|phone|computer|laptop|car|food|burger|pizza|doner|kebab|mascot|object|vehicle|chair|table|vending machine)\b/i;

const inferMemeCategoryFromIdea = (idea: string): MemeCategory | null => {
  const lower = normalizeTurkishToken(softTranslateTurkish(idea));

  if (/\b(printer|office|excel|meeting|boss|asap|mail|yazici|ofis|toplanti|patron)\b/i.test(lower)) {
    return "office_work";
  }
  if (/\b(exam|school|student|teacher|class|math|sinav|okul|ogrenci|hoca|ders|matematik)\b/i.test(lower)) {
    return "school_student";
  }
  if (/\b(mom|mother|father|family|remote|bayram|anne|baba|aile|kumanda|misafir)\b/i.test(lower)) {
    return "family";
  }
  if (/\b(whatsapp|story|cargo|delivery|online|cart|kargo|sepet|mesaj)\b/i.test(lower)) {
    return "internet_culture";
  }
  if (/\b(dolmus|pazar|tea|cay|apartment|apartman|market|minibus)\b/i.test(lower)) {
    return "turkish_everyday";
  }

  return null;
};

const memeCategoryFromState = (state: PromptFormState): MemeCategory =>
  state.memeCategory === "Random" ? inferMemeCategoryFromIdea(state.idea) ?? pick(humanMemeCategories) : state.memeCategory;

export const ensureHumanOnlyMemeSubject = (subject: string, category: MemeCategory = "reaction") => {
  const translated = clarifyAmbiguousAge(softTranslateTurkish(subject)).trim();
  const matchingArchetypes = humanMemeArchetypes.filter((item) => item.compatibleCategories.includes(category));

  if (!translated || nonHumanMemeSubjectPattern.test(translated)) {
    return pick(matchingArchetypes.length ? matchingArchetypes : humanMemeArchetypes);
  }

  const lower = translated.toLowerCase();
  const directMatch = humanMemeArchetypes.find(
    (item) => lower.includes(item.label.toLowerCase()) || item.promptTraits.some((trait) => lower.includes(trait))
  );

  if (directMatch) {
    return directMatch;
  }

  if (/\b(student|teacher|worker|cashier|father|mother|uncle|aunt|teenager|manager|guard|employee|person|man|woman|group|family)\b/i.test(translated)) {
    return {
      id: "user_defined_human",
      label: translated,
      description: "user-defined human meme subject",
      compatibleCategories: [category],
      promptTraits: ["clear human reaction", "relatable everyday posture", "meme-ready facial expression"]
    };
  }

  return pick(matchingArchetypes.length ? matchingArchetypes : humanMemeArchetypes);
};

const memeSituationForInput = (idea: string, category: MemeCategory) => {
  const lower = normalizeTurkishToken(softTranslateTurkish(idea));
  const categorySituations = memeSituationsArchive.filter((item) => item.category === category);
  const fallback = () => pick(categorySituations.length ? categorySituations : memeSituationsArchive);

  if (/\bprinter|yazici\b/i.test(lower)) {
    return memeSituationsArchive.find((item) => item.id === "printer_argument") ?? fallback();
  }
  if (/\bcat|kedi\b/i.test(lower)) {
    return {
      id: "reacting_to_pet_chaos",
      category,
      description: "staring at the household pet like it caused a financial crisis",
      humorLogic: "the funny part is the human's serious reaction to a tiny domestic problem",
      promptAdditions: ["pet remains secondary in the background", "human face is the clear focal point", "kitchen-table seriousness"],
      captionTemplates: ["when the rent is late but the attitude is early", "me negotiating with the house CEO", "the pet did nothing and somehow won"]
    };
  }
  if (/\bbill|fatura|electricity\b/i.test(lower)) {
    return memeSituationsArchive.find((item) => item.id === "electricity_bill") ?? fallback();
  }
  if (/\bexam|sinav|math|matematik\b/i.test(lower)) {
    return memeSituationsArchive.find((item) => item.id === "exam_skipped_topic") ?? fallback();
  }
  if (/\bmessage|mesaj|whatsapp\b/i.test(lower)) {
    return memeSituationsArchive.find((item) => item.id === "wrong_message") ?? fallback();
  }

  return fallback();
};

const memeCaptionFor = (archetype: HumanMemeArchetype, situation: MemeSituation) =>
  pick(situation.captionTemplates).replace("{subject}", archetype.label);

const buildMemeCombo = (state: PromptFormState): MemeCombo => {
  const randomIdeaText = `${state.memeSubject} ${state.memeSituation}`.trim().toLowerCase();
  const useStoredRandom = Boolean(state.memeSubject && state.memeSituation && state.idea.trim().toLowerCase() === randomIdeaText);
  const category = useStoredRandom
    ? (state.memeCategory === "Random" ? "reaction" : state.memeCategory)
    : memeCategoryFromState(state);
  const archetype = useStoredRandom
    ? ensureHumanOnlyMemeSubject(state.memeSubject, category)
    : ensureHumanOnlyMemeSubject(state.idea, category);
  const situation = useStoredRandom
    ? {
        id: "stored_random",
        category,
        description: state.memeSituation,
        humorLogic: "human reaction drives the joke",
        promptAdditions: [],
        captionTemplates: [state.memeCaptionIdea || "me trying to act normal"]
      }
    : memeSituationForInput(state.idea, category);
  const style = useStoredRandom
    ? memeVisualStyles.find((item) => item.label === state.memeComedicStyle) ?? pick(memeVisualStyles)
    : state.customStyle
      ? ({
          id: "custom_meme_style",
          label: state.customStyle,
          cameraTraits: [state.deviceCustom || "badly cropped phone photo"],
          qualityTraits: ["intentionally imperfect meme quality"],
          colorTraits: ["unpolished everyday colors"],
          negativePromptAdd: ["perfect studio lighting", "polished commercial look"],
          negativePromptRemove: ["low quality", "bad crop"]
        } satisfies MemeVisualStyle)
      : pick(memeVisualStyles);

  return {
    category,
    subject: archetype.label,
    situation: situation.description,
    expression: useStoredRandom ? state.memeExpression || pick(memeExpressions) : pick(memeExpressions),
    environment: state.environment || pick(memeEnvironments),
    comedicStyle: style.label,
    cameraStyle: compact([...style.cameraTraits, ...style.qualityTraits, ...style.colorTraits]).join(", "),
    captionIdea: useStoredRandom ? state.memeCaptionIdea || memeCaptionFor(archetype, situation) : memeCaptionFor(archetype, situation)
  };
};

const createMemePrompt = (inputState: PromptFormState, enhance = false): GeneratedPrompt => {
  const state = resolveRandomSelections(inputState);
  const combo = buildMemeCombo(state);
  const negativePrompt = cleanText(
    compact([
      "non-human main character",
      "animal main character",
      "robot main character",
      "object as character",
      "talking food",
      "cartoon mascot",
      "perfect studio lighting",
      "polished commercial look",
      "beauty retouching",
      "ultra clean image",
      "elegant composition",
      "serious fashion editorial",
      "premium luxury campaign",
      "fantasy armor",
      "clean corporate stock photo",
      "text",
      "watermark",
      "logo",
      state.negativePrompt
    ]).join(", ")
  );
  const finalPrompt = cleanText(
    lengthTrim(
      sentence([
        `human-only meme image with ${combo.subject} as the main subject`,
        `${combo.subject} ${combo.situation}`,
        `with ${combo.expression}`,
        `exaggerated but readable body language`,
        combo.environment,
        "the comedy comes from the human reaction, not from a non-human character",
        modelStyleDirection(state),
        combo.comedicStyle,
        combo.cameraStyle,
        "intentionally awkward framing",
        "visible everyday clutter",
        "slightly bad timing",
        "absurd internet meme humor",
        "realistic snapshot logic",
        "clear meme potential",
        enhance ? "make the joke instantly understandable without adding text inside the image" : "visually understandable joke"
      ]),
      state.promptLength,
      enhance
    )
  );
  const outputFinalPrompt = outputText(state, finalPrompt);
  const outputNegativePrompt = outputText(state, negativePrompt);
  const outputCaptionIdea = outputText(state, combo.captionIdea);

  return {
    id: crypto.randomUUID(),
    title: titleFromIdea(combo.captionIdea),
    createdAt: new Date().toISOString(),
    mainPrompt: outputFinalPrompt,
    negativePrompt: outputNegativePrompt,
    modelTips: outputList(state, [
      "Keep the image itself readable without relying on embedded text; use the caption idea outside the image if needed.",
      "Low quality, bad crop, flash, compression and awkward zoom are intentional in this meme mode.",
      modelStyleDirection(state)
    ]),
    promptJson: {
      idea_type: "Meme / Funny Prompt",
      target_model: state.targetModel,
      human_only: true,
      category: combo.category,
      human_archetype: outputText(state, combo.subject),
      subject: outputText(state, combo.subject),
      subject_details: outputText(state, combo.expression),
      environment: outputText(state, combo.environment),
      visual_medium: outputText(state, combo.comedicStyle),
      style: outputText(state, cleanText(`internet meme visual prompt, ${modelStyleDirection(state)}`)),
      lighting: outputText(state, combo.cameraStyle),
      camera: outputText(state, combo.cameraStyle),
      texture: outputText(state, "low-resolution compression, awkward crop, imperfect snapshot texture"),
      mood: outputText(state, "absurd, funny, exaggerated"),
      colors: outputText(state, "unpolished everyday colors"),
      meme_subject: outputText(state, combo.subject),
      absurd_situation: outputText(state, combo.situation),
      facial_expression: outputText(state, combo.expression),
      comedic_style: outputText(state, combo.comedicStyle),
      camera_style: outputText(state, combo.cameraStyle),
      caption_idea: outputCaptionIdea,
      negative_prompt: outputNegativePrompt,
      final_prompt: outputFinalPrompt
    },
    analysis: {
      subjectType: "meme subject",
      sceneType: "absurd everyday comedy",
      timePeriod: null,
      visualMedium: combo.comedicStyle,
      cameraBehavior: combo.cameraStyle,
      qualityProfile: "intentionally imperfect meme image, low-resolution acceptable",
      lightingProfile: "uncontrolled everyday lighting",
      compositionStyle: "awkward readable crop with clear reaction focus",
      emotionalTone: "absurd, funny, exaggerated",
      aestheticDirection: `Human Meme Archive, ${combo.category}, internet meme culture`,
      realismLevel: "realistic snapshot with absurd staging",
      intendedImperfections: ["bad crop", "low resolution", "compression", "awkward zoom", "harsh or flat lighting"],
      conflictingTraits: ["premium commercial polish", "serious editorial perfection"],
      safetyFlags: []
    },
    visualLogic: {
      promptAdditions: [combo.comedicStyle, combo.cameraStyle, combo.expression],
      negativePromptAdd: ["perfect studio lighting", "polished commercial look", "serious fashion editorial"],
      negativePromptRemove: ["low quality", "blurry", "jpeg artifacts", "bad crop"],
      suggestedSettings: {
        lighting: combo.cameraStyle,
        cameraAngle: "awkward reaction framing",
        qualityLevel: "simple",
        texture: "low-resolution meme compression",
        aspectRatio: state.aspectRatio
      }
    },
    captionIdea: outputCaptionIdea,
    isFavorite: false
  };
};

const randomMemeCombo = (preferredCategory?: MemeCategory): MemeCombo => {
  const category = preferredCategory ?? pick(humanMemeCategories);
  const archetypes = humanMemeArchetypes.filter((item) => item.compatibleCategories.includes(category));
  const archetype = pick(archetypes.length ? archetypes : humanMemeArchetypes);
  const situations = memeSituationsArchive.filter((item) => item.category === category);
  const situation = pick(situations.length ? situations : memeSituationsArchive);
  const style = pick(memeVisualStyles);

  return {
    category,
    subject: archetype.label,
    situation: situation.description,
    expression: pick(memeExpressions),
    environment: pick(memeEnvironments),
    comedicStyle: style.label,
    cameraStyle: compact([...style.cameraTraits, ...style.qualityTraits, ...style.colorTraits]).join(", "),
    captionIdea: memeCaptionFor(archetype, situation)
  };
};

const randomizeMemePromptState = (state: PromptFormState): PromptFormState => {
  const preferredCategory = state.memeCategory === "Random" ? undefined : state.memeCategory;
  const combo = randomMemeCombo(preferredCategory);

  const randomized: PromptFormState = {
    ...state,
    ideaType: "Meme / Funny Prompt",
    memeCategory: state.memeCategory === "Random" ? "Random" : combo.category,
    idea: `${combo.subject} ${combo.situation}`,
    mode: "Photorealistic",
    subjectDetails: combo.subject,
    environment: combo.environment,
    mood: "absurd, funny, exaggerated",
    colorPalette: "unpolished everyday colors",
    lighting: "harsh flash",
    cameraAngle: "medium close-up",
    lens: "wide angle",
    qualityLevel: "simple",
    styleIntensity: "subtle",
    visualMediumPreset: "old compact digital camera photo",
    framingPreset: "slightly crooked crop",
    modelCameraPosePreset: "awkward candid eye contact",
    modelMoodPreset: "old social media awkwardness",
    devicePreset: "cheap Android phone camera",
    colorGradePreset: "washed Facebook upload colors",
    texturePreset: "compressed JPEG texture",
    customStyle: combo.comedicStyle,
    deviceCustom: combo.cameraStyle,
    memeSubject: combo.subject,
    memeSituation: combo.situation,
    memeExpression: combo.expression,
    memeComedicStyle: combo.comedicStyle,
    memeCameraStyle: combo.cameraStyle,
    memeCaptionIdea: combo.captionIdea
  };

  return applyRandomLocks(state, randomized);
};

export const createPrompt = (inputState: PromptFormState, enhance = false): GeneratedPrompt => {
  if (inputState.ideaType === "Meme / Funny Prompt") {
    return createMemePrompt(inputState, enhance);
  }

  const state = resolveRandomSelections(inputState);
  const idea = softTranslateTurkish(state.idea || state.subjectDetails || defaultIdeaFor(state));
  const displayIdea = clarifyAmbiguousAge(idea);
  const style = state.mode === "Custom" ? state.customStyle || "custom contemporary visual style" : state.mode;
  const guidance = modeGuidance[state.mode].join(", ");
  const semanticInput = compact([
    idea,
    state.subjectDetails,
    state.environment,
    state.mood,
    state.colorPalette,
    state.extraInstructions,
    state.customStyle,
    ...selectedDetailParts(state),
    style
  ]).join(" ");
  const analysis = analyzeUserIntent(semanticInput, state);
  const inferredLogic = inferVisualLogic(analysis);
  const visualLogic = resolveConflicts(analysis, inferredLogic);
  const suggested = visualLogic.suggestedSettings;
  const completedIdea = completeIdea(displayIdea, analysis);
  const lockedIdentity = identityIsLocked(state);
  const medium = compact([valueOr(state.visualMediumPreset, analysis.visualMedium), state.visualMediumCustom]).join(", ");
  const subject = analysis.safetyFlags.length > 0 ? "safe documentary subject" : state.subjectDetails || completedIdea;
  const gender = detailValue(state.subjectGender, state.subjectGenderCustom);
  const age = ageDetail(state);
  const role = detailValue(state.rolePreset, state.roleCustom);
  const bodyType = detailValue(state.bodyTypePreset, state.bodyTypeCustom);
  const hair = detailValue(state.hairstylePreset, state.hairstyleCustom);
  const expression = detailValue(state.expressionPreset, state.expressionCustom);
  const subjectCount = detailValue(state.subjectCountPreset, state.subjectCountCustom);
  const groupComposition = detailValue(state.groupCompositionPreset, state.groupCompositionCustom);
  const interaction = detailValue(state.interactionPreset, state.interactionCustom);
  const faceDetails = cleanText(
    compact([
      detailValue(state.ethnicityPreset, state.ethnicityCustom),
      detailValue(state.skinTonePreset, state.skinToneCustom),
      detailValue(state.skinTexturePreset, state.skinTextureCustom),
      detailValue(state.faceShapePreset, state.faceShapeCustom),
      detailValue(state.facialStructurePreset, state.facialStructureCustom),
      detailValue(state.nosePreset, state.noseCustom),
      detailValue(state.eyeShapePreset, state.eyeShapeCustom),
      detailValue(state.eyeColorPreset, state.eyeColorCustom),
      detailValue(state.eyebrowPreset, state.eyebrowCustom),
      detailValue(state.lipShapePreset, state.lipShapeCustom),
      detailValue(state.hairColorPreset, state.hairColorCustom),
      detailValue(state.hairTexturePreset, state.hairTextureCustom),
      detailValue(state.distinctiveFeaturePreset, state.distinctiveFeatureCustom)
    ]).join(", ")
  );
  const makeup = compact([
    explicit(state.makeupStylePreset),
    explicit(state.makeupBasePreset),
    explicit(state.makeupEyePreset),
    explicit(state.makeupLipPreset),
    explicit(state.makeupCheekPreset),
    explicit(state.makeupBrowLashPreset),
    explicit(state.makeupFinishPreset),
    state.makeupCustom
  ]).join(", ");
  const clothing = categoryValue(state.clothingCategory, state.clothingPreset, state.clothingCustom);
  const clothingParts = cleanText(
    compact([
      detailValue(state.accessoryPreset, state.accessoryCustom)
        ? `accessories: ${detailValue(state.accessoryPreset, state.accessoryCustom)}`
        : undefined,
      detailValue(state.topPreset, state.topCustom) ? `top: ${detailValue(state.topPreset, state.topCustom)}` : undefined,
      detailValue(state.bottomPreset, state.bottomCustom)
        ? `bottom: ${detailValue(state.bottomPreset, state.bottomCustom)}`
        : undefined,
      detailValue(state.shoesPreset, state.shoesCustom)
        ? `shoes: ${detailValue(state.shoesPreset, state.shoesCustom)}`
        : undefined
    ]).join(", ")
  );
  const styling = detailValue(state.wardrobePreset, state.wardrobeCustom);
  const pose = categoryValue(state.poseCategory, state.posePreset, state.poseCustom);
  const modelCameraPose = detailValue(state.modelCameraPosePreset, state.modelCameraPoseCustom);
  const modelMood = detailValue(state.modelMoodPreset, state.modelMoodCustom);
  const place = detailValue(state.placePreset, state.placeCustom);
  const background = detailValue(state.backgroundPreset, state.backgroundCustom);
  const environment = state.environment || place || "a believable environment that supports the subject";
  const sceneDetail = detailValue(state.sceneDetailPreset, state.sceneDetailCustom);
  const mood = state.mood || analysis.emotionalTone;
  const colors = suggested.colorPalette || state.colorPalette || "cohesive colors with natural contrast";
  const lighting = compact([suggested.lighting || state.lighting, state.lightingCustom]).join(", ");
  const cameraAngle = compact([suggested.cameraAngle || state.cameraAngle, state.cameraAngleCustom]).join(", ");
  const framing = compact([valueOr(state.framingPreset, analysis.compositionStyle), state.framingCustom]).join(", ");
  const lens = compact([suggested.lens || state.lens, state.lensCustom]).join(", ");
  const device = detailValue(state.devicePreset, state.deviceCustom);
  const era = compact([state.eraPreset !== "Auto" ? state.eraPreset : analysis.timePeriod || "", state.eraCustom]).join(", ");
  const colorGrade = detailValue(state.colorGradePreset, state.colorGradeCustom);
  const texture = compact([
    state.texturePreset !== "Auto"
      ? state.texturePreset
      : suggested.texture || visualLogic.promptAdditions.find((item) => item.includes("texture")) || "natural surface detail",
    state.textureCustom
  ]).join(", ");
  const qualityLevel = suggested.qualityLevel || state.qualityLevel;
  const camera = compact([framing, cameraAngle, lens, device]).join(", ");
  const quality = compact([qualityPhrase(qualityLevel, state.promptLength), state.qualityLevelCustom, state.styleIntensityCustom]).join(", ");
  const identityParts = compact([subjectCount, age, gender, bodyType, hair, faceDetails, groupComposition, interaction]);
  const preservedReferenceSubjectParts = compact([
    subjectCount && subjectCount !== "single model" ? subjectCount : undefined,
    groupComposition,
    interaction
  ]);
  const modeSubjectAdditions =
    state.mode === "Mature Editorial Short"
      ? ["clearly mature 21+ appearance", "consensual non-explicit editorial framing"]
      : state.mode === "NSFW Adult Mode"
        ? ["clearly mature appearance", "sensual editorial styling", "tasteful staged scene", "non-explicit intimate framing"]
      : [];
  const nonIdentitySubjectParts = compact([
    ...modeSubjectAdditions,
    role,
    expression,
    makeup,
    clothing,
    clothingParts,
    styling,
    pose,
    modelCameraPose,
    modelMood
  ]);
  const visibleSubjectDetails = lockedIdentity
    ? compact([...preservedReferenceSubjectParts, ...nonIdentitySubjectParts])
    : compact([...identityParts, ...nonIdentitySubjectParts]);
  const modeNegative = modeNegativeAdditions[state.mode] ?? [];
  const targetModelNegative =
    state.targetModel === "GPT Image 2" || state.targetModel === "Nano Banana 2"
      ? ["unrequested text", "caption overlay", "interface elements", "prompt text in image"]
      : [];

  const fallbackParts =
    analysis.safetyFlags.length > 0
      ? compact([
          `Safe fictional ${medium} based on ${completedIdea}.`,
          "Keep the scene public, staged, or clearly consensual; avoid minor, hidden-camera, non-consensual, or private-space violation cues.",
          `${lighting} lighting, ${camera}, ${quality}`
        ])
      : compact([
          completedIdea,
          referenceInstruction(state),
          state.targetModelCustom,
          modelStyleDirection(state),
          `${medium}, ${style}${state.mode !== "Custom" && state.customStyle ? `, ${state.customStyle}` : ""}`,
          clarifyAmbiguousAge(softTranslateTurkish(subject)) !== completedIdea
            ? clarifyAmbiguousAge(softTranslateTurkish(subject))
            : undefined,
          visibleSubjectDetails.length
            ? visibleSubjectDetails.join(", ")
            : undefined,
          `${softTranslateTurkish(environment)}${sceneDetail ? `, ${sceneDetail}` : ""}${background ? `, ${background}` : ""}`,
          era ? `${era} period details, era-matched objects, styling, camera quality` : undefined,
          camera,
          analysis.cameraBehavior,
          framing !== analysis.compositionStyle ? analysis.compositionStyle : undefined,
          lighting,
          colorGrade || analysis.lightingProfile,
          softTranslateTurkish(colors),
          texture,
          analysis.qualityProfile,
          quality,
          softTranslateTurkish(mood),
          analysis.aestheticDirection,
          guidance,
          state.styleIntensity === "highly detailed" ? "meaningful micro-details in clothing, surfaces, background objects and light behavior without clutter" : undefined,
          state.styleIntensity === "subtle" ? "restrained, natural, not over-directed" : undefined,
          state.extraInstructions && softTranslateTurkish(state.extraInstructions),
          enhance ? "specific, visually directed, clear focal point, no generic stock-photo feeling" : "clear focal point"
        ]);

  const subjectPhrase = cleanText(
    compact([
      clarifyAmbiguousAge(softTranslateTurkish(subject)) !== completedIdea
        ? clarifyAmbiguousAge(softTranslateTurkish(subject))
        : completedIdea,
      visibleSubjectDetails.length ? `with ${naturalList(visibleSubjectDetails)}` : undefined
    ]).join(", ")
  );
  const environmentPhrase = cleanText(
    compact([softTranslateTurkish(environment), sceneDetail, background, era ? `${era} period details` : undefined]).join(", ")
  );
  const cameraPhrase = cleanText(
    compact([camera, analysis.cameraBehavior, framing !== analysis.compositionStyle ? analysis.compositionStyle : undefined]).join(", ")
  );
  const lightPhrase = cleanText(compact([lighting, colorGrade || analysis.lightingProfile, softTranslateTurkish(colors)]).join(", "));
  const texturePhrase = cleanText(compact([texture, analysis.qualityProfile, quality]).join(", "));
  const moodPhrase = cleanText(compact([softTranslateTurkish(mood), analysis.aestheticDirection, guidance]).join(", "));
  const poseLine = cleanText(compact([pose, modelCameraPose, modelMood, expression]).join(", "));
  const outfitLine = cleanText(compact([clothing, clothingParts, styling]).join(", "));
  const detailLine = cleanText(
    compact([
      outfitLine ? `outfit: ${outfitLine}` : undefined,
      makeup ? `makeup: ${makeup}` : undefined,
      texturePhrase && (state.texturePreset !== "Auto" || state.textureCustom) ? `texture: ${texturePhrase}` : undefined
    ]).join("; ")
  );
  const sectionLines = (heading: string, body?: string) => (body ? [heading, `${body}.`] : []);
  const naturalPrompt = compact([
    finishSentence(`${completedIdea}`),
    subjectPhrase && subjectPhrase !== cleanText(completedIdea) ? finishSentence(`Show ${subjectPhrase}`) : undefined,
    finishSentence(`Set the moment in ${environmentPhrase || "a believable environment that supports the subject"}`),
    referenceInstruction(state) ? finishSentence(referenceInstruction(state)) : undefined,
    finishSentence(`Use ${medium} with ${style}${state.mode !== "Custom" && state.customStyle ? `, ${state.customStyle}` : ""}; ${modelStyleDirection(state)}`),
    finishSentence(`Frame it with ${cameraPhrase || "a clear camera setup"} so the image has a deliberate focal point and believable visual hierarchy`),
    finishSentence(`Light it with ${lightPhrase || "natural, coherent lighting"} and keep the color palette visually consistent`),
    texturePhrase && (state.texturePreset !== "Auto" || state.textureCustom || state.qualityLevelCustom || state.styleIntensityCustom)
      ? finishSentence(`Render ${texturePhrase} while keeping the image cohesive instead of overprocessed`)
      : undefined,
    finishSentence(`The mood should feel ${moodPhrase || "intentional, grounded and visually readable"}`),
    state.styleIntensity === "highly detailed"
      ? finishSentence("Add meaningful micro-details in clothing, surfaces, background objects and light behavior without clutter")
      : undefined,
    state.styleIntensity === "subtle" ? finishSentence("Keep the direction restrained, natural and not over-staged") : undefined,
    state.extraInstructions ? finishSentence(softTranslateTurkish(state.extraInstructions)) : undefined,
    enhance ? finishSentence("Make it specific, visually directed and free of generic stock-photo feeling") : undefined
  ]).join(" ");
  const rawSnapshotSignal = compact([
    state.idea,
    state.mode,
    state.visualMediumPreset !== "Auto" ? state.visualMediumPreset : undefined,
    state.visualMediumCustom,
    state.devicePreset !== "Auto" ? state.devicePreset : undefined,
    state.deviceCustom,
    state.texturePreset !== "Auto" ? state.texturePreset : undefined,
    state.textureCustom,
    state.framingPreset !== "Auto" ? state.framingPreset : undefined,
    state.framingCustom,
    state.qualityLevelCustom,
    state.customStyle,
    state.extraInstructions
  ]).join(" ");
  const wantsRawSnapshotGptIntro =
    /\b(iphone|phone|smartphone|android|facebook|whatsapp|webcam|video|snapshot|candid|jpeg|compression|low[- ]?quality|low[- ]?resolution|blur|blurry|raw|old compact|consumer camera|crooked|accidental|poor white balance|overexposed|blown highlights)\b/i.test(
      rawSnapshotSignal
    );
  const gptIntro = wantsRawSnapshotGptIntro
    ? cleanText(
        compact([
          /\biphone\b/i.test(rawSnapshotSignal)
            ? "ultra realistic iPhone candid photo"
            : /\b(phone|smartphone|android)\b/i.test(rawSnapshotSignal)
              ? "realistic phone candid photo"
              : /\b(webcam)\b/i.test(rawSnapshotSignal)
                ? "early webcam still"
                : /\b(video|facebook)\b/i.test(rawSnapshotSignal)
                  ? "old phone-video still"
                : /\b(old compact|consumer camera)\b/i.test(rawSnapshotSignal)
                  ? "raw consumer camera snapshot"
                  : "raw candid photo",
          /\b(low[- ]?quality|low[- ]?resolution)\b/i.test(rawSnapshotSignal) ? "low quality" : undefined,
          /\b(blur|blurry)\b/i.test(rawSnapshotSignal) ? "slight blur" : undefined,
          /\b(jpeg|compression|facebook|whatsapp|video)\b/i.test(rawSnapshotSignal) ? "compression artifacts" : undefined,
          /\b(imperfect|crooked|accidental)\b/i.test(rawSnapshotSignal) ? "imperfect framing" : undefined,
          /\b(overexposed|blown highlights)\b/i.test(rawSnapshotSignal) ? "blown highlights" : undefined,
          /\b(poor white balance|greenish|yellow)\b/i.test(rawSnapshotSignal) ? "poor white balance" : undefined,
          /\b(raw|snapshot|candid|facebook|whatsapp|video)\b/i.test(rawSnapshotSignal) ? "raw snapshot aesthetic" : undefined
        ]).join(", ")
      )
    : "";

  const gptSectionedPrompt = cleanPromptText(
    compact([
      gptIntro,
      `SCENE: ${subjectPhrase || completedIdea}. ${environmentPhrase || "A simple believable indoor or outdoor environment with visible everyday context."}`,
      "CAMERA & COMPOSITION",
      `${cameraPhrase || "eye-level handheld candid shot, imperfect framing, subject not perfectly centered, natural snapshot feel"}.`,
      ...sectionLines("POSE & BODY LANGUAGE", poseLine),
      ...sectionLines("EXPRESSION", expression),
      ...sectionLines("MAKEUP", makeup),
      ...sectionLines("OUTFIT", outfitLine),
      "ENVIRONMENT",
      `${environmentPhrase || "believable everyday environment with practical objects and readable background details"}.`,
      "LIGHTING",
      `${lightPhrase || "flat practical lighting, low contrast, realistic indoor or outdoor exposure"}.`,
      ...sectionLines(
        "MICRO REALISM",
        state.texturePreset !== "Auto" || state.textureCustom || wantsRawSnapshotGptIntro ? texturePhrase : undefined
      ),
      "MOOD",
      `${moodPhrase || "unplanned, candid, realistic and visually grounded"}; keep it staged or clearly consensual, never hidden-camera or non-consensual.`
    ]).join("\n\n")
  );
  const nanoBananaPrompt = cleanPromptText(
    [
      "Create a detailed image with strong subject consistency and clear edit instructions.",
      `SUBJECT: ${subjectPhrase || completedIdea}.`,
      referenceInstruction(state) || "If a reference image is provided, preserve the same subject identity and only change the requested visual elements.",
      poseLine ? `ACTION / POSE: ${poseLine}.` : undefined,
      `LOCATION: ${environmentPhrase || "a specific believable setting with readable background details"}.`,
      `COMPOSITION: ${cameraPhrase || "clear framing, intentional composition, visible foreground and background relationship"}.`,
      `STYLE: ${medium}, ${style}${state.customStyle ? `, ${state.customStyle}` : ""}.`,
      `LIGHTING / COLOR: ${lightPhrase || "coherent lighting and controlled color palette"}.`,
      detailLine ? `DETAILS: ${detailLine}.` : undefined,
      "EDITING RULES: change only the requested scene, pose, styling, lighting and background; keep unrelated details stable; avoid accidental text, logos or watermarks."
    ].filter(Boolean).join("\n\n")
  );
  const grokReferenceLine =
    referenceInstruction(state) ||
    "Keep the main subject consistent: preserve the same face identity, natural anatomy, clothing silhouette, environment layout, camera angle and framing; avoid extra characters entering the frame.";
  const grokStylingLine = cleanText(
    compact([
      outfitLine ? `wardrobe and styling should show ${outfitLine}` : undefined,
      makeup ? `makeup should show ${makeup}` : undefined
    ]).join("; ")
  );
  const grokFinishLine = cleanText(
    compact([
      medium,
      style,
      state.customStyle,
      texturePhrase && (state.texturePreset !== "Auto" || state.textureCustom || wantsRawSnapshotGptIntro)
        ? texturePhrase
        : undefined
    ]).join(", ")
  );
  const grokImaginePrompt = cleanPromptText(
    compact([
      gptIntro,
      `Subject is ${subjectPhrase || completedIdea}.`,
      poseLine
        ? `The subject should be ${poseLine}, with the body language and facial expression clearly readable from the camera position.`
        : undefined,
      grokStylingLine ? `${grokStylingLine}.` : undefined,
      `Place the subject in ${environmentPhrase || "a specific believable environment with readable everyday context"}. The setting should feel intentional, with practical objects, surface texture and spatial depth supporting the concept.`,
      `Use ${cameraPhrase || "a clear camera angle with deliberate framing and readable subject hierarchy"}. The frame should have a strong focal point and a natural relationship between foreground, subject and background.`,
      `Lighting should feel ${lightPhrase || "coherent, practical and visually controlled"}, with believable shadows, color behavior and exposure.`,
      grokFinishLine
        ? `Render the final image as ${grokFinishLine}, preserving realistic materials, natural anatomy and a production-ready finish rather than a flat costume portrait.`
        : undefined,
      `The final image should resemble ${moodPhrase || "an emotion-driven, grounded and visually clear scene"}, like a still from a carefully directed real-world visual story.`,
      grokReferenceLine
    ]).join(" ")
  );

  const rawMainPrompt =
    state.targetModel === "GPT Image 2"
      ? gptSectionedPrompt
      : state.targetModel === "Nano Banana 2"
        ? nanoBananaPrompt
        : state.targetModel === "Grok Imagine"
          ? grokImaginePrompt
          : naturalPrompt || sentence(fallbackParts);
  const effectivePromptLength: PromptLength =
    state.mode === "Mature Editorial Short" ? "Short" : state.promptLength;
  const mainPrompt = cleanPromptText(lengthTrim(rawMainPrompt, effectivePromptLength, enhance));
  const negativePrompt = buildNegativePrompt(
    analysis,
    {
      ...visualLogic,
      negativePromptAdd: [...visualLogic.negativePromptAdd, ...modeNegative, ...targetModelNegative]
    },
    state.negativePrompt
  );
  const outputMainPrompt = outputText(state, mainPrompt);
  const outputNegativePrompt = outputText(state, negativePrompt);
  const outputSafetyMessage = outputText(
    state,
    "Hard safety flags were detected, so the prompt was redirected away from minor, hidden-camera, non-consensual, or private-space violation cues."
  );

  return {
    id: crypto.randomUUID(),
    title: titleFromIdea(displayIdea),
    createdAt: new Date().toISOString(),
    mainPrompt: outputMainPrompt,
    negativePrompt: outputNegativePrompt,
    modelTips: outputList(state, modelTipsFor(state)),
    promptJson: {
      idea_type: state.ideaType,
      target_model: state.targetModel,
      subject: outputText(state, clarifyAmbiguousAge(softTranslateTurkish(subject))),
      subject_details: outputText(state, cleanText(visibleSubjectDetails.join(", "))),
      environment: outputText(state, softTranslateTurkish(environment)),
      visual_medium: outputText(state, medium),
      style: outputText(state, cleanText(`${style}, ${modelStyleDirection(state)}`)),
      lighting: outputText(state, lighting),
      camera: outputText(state, camera),
      texture: outputText(state, texture),
      mood: outputText(state, softTranslateTurkish(mood)),
      colors: outputText(state, softTranslateTurkish(colors)),
      negative_prompt: outputNegativePrompt,
      final_prompt: outputMainPrompt
    },
    analysis,
    visualLogic,
    safetyMessage:
      analysis.safetyFlags.length > 0
        ? outputSafetyMessage
        : undefined,
    isFavorite: false
  };
};

export const randomizePromptState = (state: PromptFormState): PromptFormState => {
  const resolvedIdeaType = state.ideaType === "Random" ? pick(nonMemeIdeaTypes) : state.ideaType;
  const nsfwActive = state.mode === "NSFW Adult Mode";

  if (resolvedIdeaType === "Meme / Funny Prompt") {
    return randomizeMemePromptState(state);
  }

  const seedPool = richIdeaSeedsByType[resolvedIdeaType];
  const seed = seedPool?.length ? pick(seedPool) : pickRandomSeed(state.idea);
  const compatibleProfiles = coherentRandomProfiles.filter((profile) => profile.ideaTypes.includes(resolvedIdeaType));
  const profile = pick(compatibleProfiles.length ? compatibleProfiles : coherentRandomProfiles);
  const randomOption = (options: string[]) =>
    options.length > 1 ? options[1 + Math.floor(Math.random() * (options.length - 1))] : options[0] ?? "Auto";
  const nsfwRandomCameraAngles = [
    "intimate handheld portrait angle",
    "medium close-up",
    "three-quarter portrait angle",
    "editorial three-quarter body angle",
    "mirror selfie angle",
    "slightly off-center snapshot angle",
    "tight direct-flash portrait crop",
    "hotel-room mirror angle",
    "low bed-level editorial angle",
    "half-body boudoir crop",
    "backlit silhouette side angle",
    "old 2010 smartphone low-angle face-focused frame",
    "unstable handheld apartment-video crop",
    "overexposed balcony doorway frame",
    "cramped hallway phone-video angle",
    "rooftop water-tank low angle"
  ];
  const nsfwRandomLighting = [
    "window light",
    "low-key side light",
    "direct on-camera flash",
    "cheap phone auto exposure",
    "candle light",
    "neon light",
    "bathroom mirror light",
    "softbox studio light",
    "overexposed window light",
    "harsh afternoon sunlight",
    "greenish yellow poor white balance",
    "dim bedside lamp",
    "TV glow in a dark room"
  ];
  const nsfwRandomClothing = [
    "tasteful lingerie editorial styling",
    "silk robe with partial shoulder exposure",
    "latex-inspired fashion outfit",
    "lace bodysuit with editorial crop",
    "oversized shirt with tasteful implied-nude framing",
    "satin slip dress",
    "high-fashion corset styling",
    "boudoir sheet-covered styling",
    "opaque bodysuit with statement jewelry",
    "luxury hotel robe with non-explicit framing",
    "fetish-inspired harness as fashion accessory over opaque outfit",
    "old apartment homewear with body-conscious silhouette",
    "thin summer dress with tasteful crop",
    "camisole and shorts in staged candid framing",
    "soft house robe held closed"
  ];
  const nsfwRandomCameraPose = [
    "direct confident gaze into camera",
    "soft half-lidded editorial gaze",
    "caught noticing the camera in a staged candid way",
    "over-the-shoulder look toward camera",
    "awkward iPhone candid eye contact",
    "mirror-facing pose with phone visible",
    "glancing back over shoulder at lens",
    "camera-aware low-angle facial reaction",
    "looking around the room without polished posing"
  ];
  const nsfwRandomMood = [
    "confident and teasing",
    "soft sensual confidence",
    "relaxed intimate mood",
    "bold editorial attitude",
    "nightlife flash-photo energy",
    "luxury boudoir calm",
    "fetish-fashion power mood",
    "raw iPhone candid confidence",
    "old Turkey apartment intimacy",
    "unpolished social-media upload mood"
  ];
  const nsfwRandomPlaces = [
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
  const nsfwRandomBackgrounds = [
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
  const nsfwRandomSceneDetails = [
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
  const nsfwRandomActionCues = [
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
  const nsfwRandomColorPalettes = [
    "washed beige, faded blue and warm skin tones",
    "green-yellow old phone white balance",
    "dim amber lamp tones with muted shadows",
    "overexposed daylight and low contrast interiors",
    "pale bathroom tiles with cold fluorescent tint",
    "dirty pastel phone-camera colors",
    "warm old-apartment browns and faded fabric colors",
    "nighttime streetlight orange and deep phone noise"
  ];
  const nsfwRandomDevices = [
    "2010 smartphone camera, low megapixel video still",
    "old iPhone camera with soft focus",
    "cheap Android phone camera, washed colors",
    "compact digital camera with direct flash",
    "low-resolution phone video frame",
    "old social media upload camera quality"
  ];
  const nsfwRandomFraming = [
    "slightly off-center snapshot framing",
    "crooked handheld candid frame",
    "tight direct-flash portrait crop",
    "through-doorway staged candid framing",
    "mirror reflection framing",
    "wide cramped-room environmental frame",
    "low phone angle with face emphasized"
  ];
  const nsfwRandomEra = ["late 2000s", "early 2010s", "2008-2013 social media era", "modern day"];
  const randomizedSubjectCount = /\b(couple|family|friends|group|team|crowd|two|three|wedding guests)\b/i.test(seed.idea)
    ? randomOption(["two models", "three models", "small group of people", "couple", "two friends", "family group"])
    : "single model";
  const lockedIdentity = identityIsLocked(state);
  const identityState = lockedIdentity
    ? {
        subjectDetails: state.subjectDetails,
        subjectGender: state.subjectGender,
        subjectGenderCustom: state.subjectGenderCustom,
        agePresentation: state.agePresentation,
        agePresentationCustom: state.agePresentationCustom,
        bodyTypePreset: state.bodyTypePreset,
        bodyTypeCustom: state.bodyTypeCustom,
        hairstylePreset: state.hairstylePreset,
        hairstyleCustom: state.hairstyleCustom,
        ethnicityPreset: state.ethnicityPreset,
        ethnicityCustom: state.ethnicityCustom,
        skinTonePreset: state.skinTonePreset,
        skinToneCustom: state.skinToneCustom,
        skinTexturePreset: state.skinTexturePreset,
        skinTextureCustom: state.skinTextureCustom,
        faceShapePreset: state.faceShapePreset,
        faceShapeCustom: state.faceShapeCustom,
        facialStructurePreset: state.facialStructurePreset,
        facialStructureCustom: state.facialStructureCustom,
        nosePreset: state.nosePreset,
        noseCustom: state.noseCustom,
        eyeShapePreset: state.eyeShapePreset,
        eyeShapeCustom: state.eyeShapeCustom,
        eyeColorPreset: state.eyeColorPreset,
        eyeColorCustom: state.eyeColorCustom,
        eyebrowPreset: state.eyebrowPreset,
        eyebrowCustom: state.eyebrowCustom,
        lipShapePreset: state.lipShapePreset,
        lipShapeCustom: state.lipShapeCustom,
        hairColorPreset: state.hairColorPreset,
        hairColorCustom: state.hairColorCustom,
        hairTexturePreset: state.hairTexturePreset,
        hairTextureCustom: state.hairTextureCustom,
        distinctiveFeaturePreset: state.distinctiveFeaturePreset,
        distinctiveFeatureCustom: state.distinctiveFeatureCustom
      }
    : {
        subjectDetails: seed.subjectDetails,
        subjectGender: randomOption(selectableDetailOptions.gender),
        subjectGenderCustom: "",
        agePresentation: randomOption(selectableDetailOptions.agePresentation),
        agePresentationCustom: "",
        bodyTypePreset: randomOption(selectableDetailOptions.bodyType),
        bodyTypeCustom: "",
        hairstylePreset: randomOption(selectableDetailOptions.hairstyle),
        hairstyleCustom: "",
        ethnicityPreset: randomOption(faceDetailOptions.ethnicity),
        ethnicityCustom: "",
        skinTonePreset: randomOption(faceDetailOptions.skinTone),
        skinToneCustom: "",
        skinTexturePreset: randomOption(faceDetailOptions.skinTexture),
        skinTextureCustom: "",
        faceShapePreset: randomOption(faceDetailOptions.faceShape),
        faceShapeCustom: "",
        facialStructurePreset: randomOption(faceDetailOptions.facialStructure),
        facialStructureCustom: "",
        nosePreset: randomOption(faceDetailOptions.nose),
        noseCustom: "",
        eyeShapePreset: randomOption(faceDetailOptions.eyeShape),
        eyeShapeCustom: "",
        eyeColorPreset: randomOption(faceDetailOptions.eyeColor),
        eyeColorCustom: "",
        eyebrowPreset: randomOption(faceDetailOptions.eyebrow),
        eyebrowCustom: "",
        lipShapePreset: randomOption(faceDetailOptions.lipShape),
        lipShapeCustom: "",
        hairColorPreset: randomOption(faceDetailOptions.hairColor),
        hairColorCustom: "",
        hairTexturePreset: randomOption(faceDetailOptions.hairTexture),
        hairTextureCustom: "",
        distinctiveFeaturePreset: randomOption(faceDetailOptions.distinctiveFeature),
        distinctiveFeatureCustom: ""
      };

  const randomized: PromptFormState = {
    ...state,
    ideaType: resolvedIdeaType,
    idea: seed.idea,
    ...identityState,
    subjectCountPreset: randomizedSubjectCount,
    subjectCountCustom: "",
    groupCompositionPreset: randomizedSubjectCount === "single model" ? "Auto" : randomOption(groupCompositionOptions),
    groupCompositionCustom: "",
    interactionPreset: randomizedSubjectCount === "single model" ? "Auto" : randomOption(interactionOptions),
    interactionCustom: "",
    environment: nsfwActive ? "" : seed.environment,
    mood: nsfwActive ? randomOption(nsfwRandomMood) : seed.mood,
    colorPalette: nsfwActive ? randomOption(nsfwRandomColorPalettes) : seed.colorPalette,
    lighting: nsfwActive
      ? randomOption(nsfwRandomLighting)
      : profile.lighting,
    cameraAngle: nsfwActive ? randomOption(nsfwRandomCameraAngles) : profile.cameraAngle,
    lens: profile.lens,
    mode: nsfwActive ? "NSFW Adult Mode" : state.lockPromptMode ? state.mode : profile.mode ?? ideaTypeModeMap[resolvedIdeaType] ?? seed.mode,
    styleIntensity: Math.random() > 0.5 ? "balanced" : "highly detailed",
    qualityLevel: Math.random() > 0.5 ? "detailed" : "ultra detailed",
    visualMediumPreset: nsfwActive ? "Auto" : profile.visualMediumPreset,
    visualMediumCustom: nsfwActive ? "intimate editorial photo or old smartphone video still" : "",
    framingPreset: nsfwActive ? randomOption(nsfwRandomFraming) : randomOption(selectableDetailOptions.framing),
    framingCustom: "",
    poseCategory: nsfwActive ? "Erotic" : profile.poseCategory,
    posePreset: nsfwActive
      ? randomOption(poseOptionsByCategory.Erotic)
      : randomOption(poseOptionsByCategory[profile.poseCategory] ?? selectableDetailOptions.pose),
    modelCameraPosePreset: nsfwActive ? randomOption(nsfwRandomCameraPose) : randomOption(modelCameraPoseOptions),
    modelMoodPreset: nsfwActive ? randomOption(nsfwRandomMood) : randomOption(modelMoodOptions),
    modelMoodCustom: "",
    modelCameraPoseCustom: "",
    poseCustom: nsfwActive ? randomOption(nsfwRandomActionCues) : "",
    rolePreset: randomOption(selectableDetailOptions.role),
    roleCustom: "",
    expressionPreset: randomOption(selectableDetailOptions.expression),
    expressionCustom: "",
    makeupStylePreset: randomOption(makeupOptions.style),
    makeupBasePreset: randomOption(makeupOptions.base),
    makeupEyePreset: randomOption(makeupOptions.eye),
    makeupLipPreset: randomOption(makeupOptions.lip),
    makeupCheekPreset: randomOption(makeupOptions.cheek),
    makeupBrowLashPreset: randomOption(makeupOptions.browLash),
    makeupFinishPreset: randomOption(makeupOptions.finish),
    makeupCustom: "",
    clothingCategory: nsfwActive ? "Erotic" : profile.clothingCategory,
    clothingPreset: nsfwActive
      ? randomOption(clothingOptionsByCategory.Erotic)
      : randomOption(clothingOptionsByCategory[profile.clothingCategory] ?? selectableDetailOptions.clothing),
    clothingCustom: nsfwActive ? randomOption(nsfwRandomClothing) : "",
    accessoryPreset: randomOption(clothingPartOptions.accessory),
    accessoryCustom: "",
    topPreset: randomOption(clothingPartOptions.top),
    topCustom: "",
    bottomPreset: randomOption(clothingPartOptions.bottom),
    bottomCustom: "",
    shoesPreset: randomOption(clothingPartOptions.shoes),
    shoesCustom: "",
    placePreset: nsfwActive ? randomOption(nsfwRandomPlaces) : randomOption(selectableDetailOptions.place),
    placeCustom: "",
    backgroundPreset: nsfwActive ? randomOption(nsfwRandomBackgrounds) : randomOption(selectableDetailOptions.background),
    backgroundCustom: "",
    devicePreset: nsfwActive ? "Auto" : profile.devicePreset,
    deviceCustom: nsfwActive ? randomOption(nsfwRandomDevices) : "",
    eraPreset: nsfwActive ? randomOption(nsfwRandomEra) : randomOption(selectableDetailOptions.era),
    eraCustom: "",
    colorGradePreset: nsfwActive ? "dirty pastel phone-camera colors" : profile.colorGradePreset,
    colorGradeCustom: "",
    texturePreset: nsfwActive ? "compressed JPEG texture" : profile.texturePreset,
    textureCustom: nsfwActive ? "low dynamic range, washed colors, soft focus, slight motion blur, poor white balance" : "",
    wardrobePreset: nsfwActive ? "boudoir-inspired editorial styling" : profile.wardrobePreset,
    wardrobeCustom: "",
    sceneDetailPreset: nsfwActive ? randomOption(nsfwRandomSceneDetails) : randomOption(selectableDetailOptions.sceneDetail),
    sceneDetailCustom: "",
    cameraAngleCustom: "",
    lightingCustom: "",
    lensCustom: "",
    aspectRatioCustom: "",
    qualityLevelCustom: "",
    styleIntensityCustom: nsfwActive ? "sensual editorial direction, cohesive intimate mood, tasteful framing" : "",
    memeSubject: "",
    memeSituation: "",
    memeExpression: "",
    memeComedicStyle: "",
    memeCameraStyle: "",
    memeCaptionIdea: ""
  };

  return applyRandomLocks(state, randomized);
};

export const prepareApiPayload = (state: PromptFormState) => ({
  provider: "mock-semantic-engine",
  engine: "rule-based-semantic-intent-v1",
  ideaType: state.ideaType,
  modelTarget: state.mode,
  input: state
});
