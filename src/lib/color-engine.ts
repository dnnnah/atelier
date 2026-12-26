import {
  ColorFamily,
  DesignerHouse,
  Garment,
  GeneratedOutfit,
  HarmonyRule,
  Occasion,
  OutfitScoreBreakdown,
  Season,
  StyleProfile,
  StyleVibe,
  Temperature,
  WeatherCondition,
} from "@/types/closet";
import { evaluateOutfitStyling, getDefaultWeatherForSeason } from "@/lib/style-rules";

export interface HSL {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export function hexToHsl(hex: string): HSL {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);

  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / delta + (g < b ? 6 : 0)) % 6;
        break;
      case g:
        h = (b - r) / delta + 2;
        break;
      default:
        h = (r - g) / delta + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hueDistance(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2) % 360;
  return diff > 180 ? 360 - diff : diff;
}

export function isLightColor(hex: string): boolean {
  const { l } = hexToHsl(hex);
  return l > 62;
}

export function classifyColorFromHex(hex: string): {
  family: ColorFamily;
  temperature: Temperature;
} {
  const { h, s, l } = hexToHsl(hex);

  if (l <= 14) return { family: "negro", temperature: "neutro" };
  if (l >= 92 && s <= 15) return { family: "blanco", temperature: "frio" };
  if (l >= 82 && s <= 24) {
    return {
      family: h >= 25 && h <= 65 ? "crema" : "blanco",
      temperature: h >= 25 && h <= 65 ? "neutro" : "frio",
    };
  }
  if (s <= 14) {
    return { family: "gris", temperature: l < 55 ? "frio" : "neutro" };
  }

  if (h >= 18 && h <= 48 && l < 36) {
    return { family: "marron", temperature: "calido" };
  }
  if (h >= 24 && h <= 48 && s <= 48 && l >= 48) {
    return { family: "beige", temperature: "calido" };
  }
  if (h >= 200 && h <= 242 && l < 32) {
    return { family: "marino", temperature: "frio" };
  }
  if (h >= 165 && h < 200) {
    return { family: "verde", temperature: "frio" };
  }
  if (h >= 70 && h < 165) {
    return {
      family: "verde",
      temperature: h < 115 ? "calido" : "frio",
    };
  }
  if (h >= 46 && h < 70) {
    return { family: "amarillo", temperature: "calido" };
  }
  if (h >= 15 && h < 46) {
    return { family: "naranja", temperature: "calido" };
  }
  if (h >= 200 && h < 260) {
    return { family: "azul", temperature: "frio" };
  }
  if (h >= 260 && h < 318) {
    return { family: "morado", temperature: "frio" };
  }
  if (h >= 318 && h < 345) {
    return { family: "rosa", temperature: "frio" };
  }
  return {
    family: "rojo",
    temperature: h >= 345 || h <= 6 ? "calido" : "frio",
  };
}

export const NEUTRAL_FAMILIES = new Set<ColorFamily>([
  "negro",
  "blanco",
  "crema",
  "gris",
  "beige",
  "marron",
  "marino",
]);

export function isNeutralGarment(g: Garment): boolean {
  const { s, l } = hexToHsl(g.colorHex);
  if (NEUTRAL_FAMILIES.has(g.colorFamily) && s <= 42) return true;
  if (s <= 18 || l <= 18 || l >= 88) return true;
  return false;
}

export function getCurrentSeason(): Exclude<Season, "todo"> {
  const month = new Date().getMonth(); // 0-11
  if (month >= 2 && month <= 4) return "primavera";
  if (month >= 5 && month <= 7) return "verano";
  if (month >= 8 && month <= 10) return "otono";
  return "invierno";
}

export function matchesSeason(g: Garment, season: Season): boolean {
  if (season === "todo") return true;
  return g.seasons.includes("todo") || g.seasons.includes(season);
}

export type HarmonyKey = Exclude<HarmonyRule, "auto" | "60-30-10">;

export const HARMONY_KEY_LABELS: Record<HarmonyKey, string> = {
  monocromatico: "Tonal / Monocromático",
  analogo: "Análogo",
  complementario: "Complementario",
  "neutro-acento": "Neutro + Acento",
};

export interface PairEvaluation {
  score: number;
  harmony: HarmonyKey;
  label: string;
  reason: string;
  undertoneMatch: "coherente" | "mixto-equilibrado" | "tension-creativa";
}

export function evaluatePairCompatibility(
  anchor: Garment,
  candidate: Garment,
  designer?: DesignerHouse
): PairEvaluation {
  const aHsl = hexToHsl(anchor.colorHex);
  const bHsl = hexToHsl(candidate.colorHex);
  const dist = hueDistance(aHsl.h, bHsl.h);
  const aNeutral = isNeutralGarment(anchor);
  const bNeutral = isNeutralGarment(candidate);
  const lDiff = Math.abs(aHsl.l - bHsl.l);

  let harmony: HarmonyKey = "neutro-acento";
  let score = 72;
  let reason = "";

  // Determine harmony relationship
  if (anchor.colorFamily === candidate.colorFamily) {
    harmony = "monocromatico";
    score = lDiff >= 12 ? 95 : 88;
    reason =
      lDiff >= 12
        ? `Gradación tonal dentro de ${anchor.colorName} con contraste de luz.`
        : `Monocromo casi puro: destaca mezclando materiales (${anchor.material} + ${candidate.material}).`;
  } else if (aNeutral && bNeutral) {
    harmony = dist <= 32 ? "monocromatico" : "neutro-acento";
    score = lDiff >= 18 ? 90 : 83;
    reason = `Dos neutros arquitectónicos (${anchor.colorName} y ${candidate.colorName}) que alargan la silueta.`;
  } else if (aNeutral !== bNeutral) {
    harmony = "neutro-acento";
    score = 92;
    reason = `El neutro ancla la base mientras ${aNeutral ? candidate.colorName : anchor.colorName} actúa como acento intencional.`;
  } else if (dist <= 22) {
    harmony = "monocromatico";
    score = 91;
    reason = `Misma temperatura cromática con una variación sutil de tono.`;
  } else if (dist <= 65) {
    harmony = "analogo";
    score = 89;
    reason = `Colores vecinos en la rueda cromática: resultado orgánico y refinado.`;
  } else if (dist >= 145 && dist <= 180) {
    harmony = "complementario";
    score = 84;
    reason = `Contraste complementario de alto impacto; funciona mejor en proporción 60/30/10.`;
  } else {
    harmony = "complementario";
    score = designer?.allowCreativeClash ? 81 : 64;
    reason = designer?.allowCreativeClash
      ? `Tensión cromática editorial al estilo ${designer.name}.`
      : `Contraste elevado; suavízalo con una capa neutra dominante.`;
  }

  // Undertone evaluation
  let undertoneMatch: PairEvaluation["undertoneMatch"] = "coherente";
  if (
    anchor.temperature === "neutro" ||
    candidate.temperature === "neutro" ||
    anchor.temperature === candidate.temperature
  ) {
    score += 5;
    undertoneMatch = "coherente";
  } else if (designer?.allowCreativeClash) {
    score += 3;
    undertoneMatch = "tension-creativa";
  } else {
    score -= 7;
    undertoneMatch = "mixto-equilibrado";
  }

  // Texture contrast bonus (especially important in tonal/minimalist looks)
  if (anchor.material !== candidate.material) {
    score += 3;
  }

  // Designer affinity boost
  if (designer && designer.id !== "libre") {
    if (
      designer.preferredFamilies.includes(candidate.colorFamily) ||
      designer.accentFamilies.includes(candidate.colorFamily)
    ) {
      score += 4;
    }
  }

  return {
    score: Math.max(40, Math.min(99, Math.round(score))),
    harmony,
    label: HARMONY_KEY_LABELS[harmony],
    reason,
    undertoneMatch,
  };
}

export interface ScoreOutfitContext {
  slots?: GeneratedOutfit["slots"];
  weather?: WeatherCondition;
  styleVibe?: StyleVibe;
  profile?: StyleProfile;
  occasion?: Occasion;
}

export function scoreOutfit(
  garments: Garment[],
  designer: DesignerHouse,
  ruleRequested: HarmonyRule,
  season: Season,
  context?: ScoreOutfitContext
): OutfitScoreBreakdown {
  // Rank garments by visual footprint for 60 / 30 / 10 assignment
  const weightRank = (g: Garment): number => {
    if (g.category === "vestidos") return 6;
    if (g.category === "abrigos") return 5;
    if (g.category === "inferiores") return 4;
    if (g.category === "tops") return 3;
    if (g.category === "calzado") return 2;
    return 1;
  };

  const sortedByWeight = [...garments].sort((a, b) => weightRank(b) - weightRank(a));
  const dominant = sortedByWeight[0];
  const secondary = sortedByWeight[1] ?? sortedByWeight[0];
  const accent = sortedByWeight[sortedByWeight.length - 1];

  // Pairwise scores
  const pairs: PairEvaluation[] = [];
  for (let i = 0; i < garments.length; i++) {
    for (let j = i + 1; j < garments.length; j++) {
      pairs.push(evaluatePairCompatibility(garments[i], garments[j], designer));
    }
  }

  const avgPair =
    pairs.length > 0
      ? pairs.reduce((sum, p) => sum + p.score, 0) / pairs.length
      : 80;

  // Detect dominant harmony type
  const harmonyCounts: Record<HarmonyKey, number> = {
    monocromatico: 0,
    analogo: 0,
    complementario: 0,
    "neutro-acento": 0,
  };
  for (const p of pairs) {
    harmonyCounts[p.harmony]++;
  }

  const uniqueFamilies = new Set(garments.map((g) => g.colorFamily));
  const nonNeutrals = garments.filter((g) => !isNeutralGarment(g));
  const uniqueMaterials = new Set(garments.map((g) => g.material));

  let harmonyType: HarmonyKey = "neutro-acento";
  if (uniqueFamilies.size <= 2 && nonNeutrals.length <= 1) {
    harmonyType = "monocromatico";
  } else if (harmonyCounts.complementario > 0 && nonNeutrals.length >= 2) {
    harmonyType = "complementario";
  } else if (harmonyCounts.analogo >= harmonyCounts["neutro-acento"] && nonNeutrals.length >= 2) {
    harmonyType = "analogo";
  } else if (nonNeutrals.length === 1 || uniqueFamilies.size === 3) {
    harmonyType = "neutro-acento";
  } else {
    harmonyType = (Object.entries(harmonyCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "neutro-acento") as HarmonyKey;
  }

  // Designer match
  let designerScore = 76;
  const preferredHits = garments.filter((g) =>
    designer.preferredFamilies.includes(g.colorFamily)
  ).length;
  const accentHits = garments.filter((g) =>
    designer.accentFamilies.includes(g.colorFamily)
  ).length;
  const materialHits = garments.filter((g) =>
    designer.signatureMaterials.includes(g.material)
  ).length;

  designerScore += Math.min(12, preferredHits * 3);
  designerScore += Math.min(6, accentHits * 3);
  designerScore += Math.min(6, materialHits * 2);
  if (designer.preferredHarmonies.includes(harmonyType)) {
    designerScore += 5;
  }
  const designerMatch = Math.max(55, Math.min(99, Math.round(designerScore)));

  // Undertone status
  const warmCount = garments.filter((g) => g.temperature === "calido").length;
  const coolCount = garments.filter((g) => g.temperature === "frio").length;
  let undertoneStatus: OutfitScoreBreakdown["undertoneStatus"] = "coherente";
  if (warmCount > 0 && coolCount > 0) {
    undertoneStatus = designer.allowCreativeClash
      ? "tension-creativa"
      : "mixto-equilibrado";
  }

  // Rule alignment bonus / penalty
  let total = avgPair * 0.65 + designerMatch * 0.25 + Math.min(10, uniqueMaterials.size * 2.5);
  if (ruleRequested !== "auto" && ruleRequested !== "60-30-10") {
    if (harmonyType === ruleRequested) {
      total += 8;
    } else {
      total -= 10;
    }
  }
  if (uniqueFamilies.size <= 3) total += 4;
  if (uniqueFamilies.size >= 5) total -= 8;

  const seasonMatches = garments.filter((g) => matchesSeason(g, season)).length;
  if (season !== "todo" && seasonMatches === garments.length) total += 3;

  // Styling, proportion, layering, climate & vibe evaluation
  const weather = context?.weather ?? getDefaultWeatherForSeason(season);
  const styleVibe = context?.styleVibe ?? "todos";
  const inferredSlots: GeneratedOutfit["slots"] = context?.slots ?? {
    outer: garments.find((g) => g.category === "abrigos"),
    top: garments.find((g) => g.category === "tops"),
    bottom: garments.find((g) => g.category === "inferiores"),
    dress: garments.find((g) => g.category === "vestidos"),
    shoes: garments.find((g) => g.category === "calzado"),
    accessories: garments.filter((g) => g.category === "accesorios"),
  };
  const styling = evaluateOutfitStyling(
    garments,
    inferredSlots,
    weather,
    styleVibe,
    context?.profile,
    context?.occasion
  );
  total += styling.adjustment;

  const finalScore = Math.max(40, Math.min(99, Math.round(total)));

  // Compose natural stylist note
  const harmonyDesc: Record<HarmonyKey, string> = {
    monocromatico: `Paleta tonal centrada en ${dominant.colorName} y matices afines.`,
    analogo: `Diálogo análogo entre tonos vecinos que aporta serenidad visual.`,
    complementario: `Contraste complementario equilibrado gracias al anclaje del 60%.`,
    "neutro-acento": `Fórmula 60-30-10 limpia: ${dominant.colorName} sostiene la base y ${accent?.colorName ?? secondary.colorName} firma el acento.`,
  };

  const textureDesc =
    uniqueMaterials.size >= 3
      ? ` Excelente riqueza táctil (${Array.from(uniqueMaterials).slice(0, 3).join(", ")}).`
      : ` Combina ${Array.from(uniqueMaterials).join(" y ")} para dar profundidad al look.`;

  const houseDesc =
    designer.id === "libre"
      ? ""
      : ` Inspirado en la estética de ${designer.name}.`;

  const undertoneDesc =
    undertoneStatus === "tension-creativa"
      ? " Mezcla cálidos y fríos con intención editorial."
      : undertoneStatus === "coherente"
        ? " Subtonos coherentes en todo el conjunto."
        : "";

  const stylingNote =
    styling.reasons.length > 0
      ? ` ${styling.reasons.slice(0, 2).join(" · ")}.`
      : "";

  return {
    total: finalScore,
    harmonyType,
    harmonyLabel: HARMONY_KEY_LABELS[harmonyType],
    rule603010: {
      dominant: {
        garmentId: dominant.id,
        colorHex: dominant.colorHex,
        colorName: dominant.colorName,
        pct: 60,
      },
      secondary: {
        garmentId: secondary.id,
        colorHex: secondary.colorHex,
        colorName: secondary.colorName,
        pct: 30,
      },
      accent:
        accent && accent.id !== dominant.id && accent.id !== secondary.id
          ? {
              garmentId: accent.id,
              colorHex: accent.colorHex,
              colorName: accent.colorName,
              pct: 10,
            }
          : undefined,
    },
    undertoneStatus,
    textureCount: uniqueMaterials.size,
    designerMatch,
    stylistNote: `${harmonyDesc[harmonyType]}${textureDesc}${undertoneDesc}${houseDesc}${stylingNote}`,
    stylingTips: styling.tips,
  };
}
