import { DESIGNER_MAP } from "@/data/designers";
import { getAccessoryKind, getClosetGroup } from "@/lib/closet-groups";
import {
  evaluatePairCompatibility,
  matchesSeason,
  scoreOutfit,
} from "@/lib/color-engine";
import {
  extractMainOutfitPairs,
  getDefaultWeatherForSeason,
  getGarmentWarmth,
  isWeatherAppropriate,
  makePairKey,
  matchesStyleVibe,
} from "@/lib/style-rules";
import {
  DesignerHouse,
  DesignerHouseId,
  Garment,
  GeneratedOutfit,
  HarmonyRule,
  Occasion,
  SavedOutfit,
  Season,
  StyleProfile,
  StyleVibe,
  WeatherCondition,
} from "@/types/closet";

export type LockedSlots = {
  outer?: Garment;
  top?: Garment;
  bottom?: Garment;
  dress?: Garment;
  shoes?: Garment;
  accessories?: Garment[];
};

interface GenerateOptions {
  wardrobe: Garment[];
  designerId: DesignerHouseId;
  rule: HarmonyRule;
  season: Season;
  weather?: WeatherCondition;
  styleVibe?: StyleVibe;
  profile?: StyleProfile;
  occasion: Occasion;
  locked?: LockedSlots;
  includeOuter?: boolean;
  includeCap?: boolean;
  includeBag?: boolean;
  includeOtherAcc?: boolean;
  excludeSignature?: string;
  avoidGarmentIds?: string[];
  dislikedPairs?: string[];
  savedOutfits?: SavedOutfit[];
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function pickCompatiblePartner(
  anchors: Garment[],
  pool: Garment[],
  designer: DesignerHouse,
  topK = 5
): Garment {
  if (pool.length <= 1) return pool[0];
  if (anchors.length === 0) return pickRandom(pool);

  const scored = pool.map((candidate) => {
    const pairAvg =
      anchors.reduce(
        (sum, a) => sum + evaluatePairCompatibility(a, candidate, designer).score,
        0
      ) / anchors.length;
    const freshnessBonus = Math.max(0, 3 - Math.min(3, candidate.wearCount * 0.5));
    const jitter = Math.random() * 4;
    return { candidate, score: pairAvg + freshnessBonus + jitter };
  });

  scored.sort((a, b) => b.score - a.score);
  const slice = scored.slice(0, Math.min(topK, scored.length));
  return slice[Math.floor(Math.random() * slice.length)].candidate;
}

export function buildOutfitSignature(slots: GeneratedOutfit["slots"]): string {
  const accSig =
    slots.accessories && slots.accessories.length > 0
      ? slots.accessories
          .map((a) => a.id)
          .sort()
          .join(",")
      : "-";
  return [
    slots.outer?.id ?? "-",
    slots.top?.id ?? "-",
    slots.bottom?.id ?? "-",
    slots.dress?.id ?? "-",
    slots.shoes?.id ?? "-",
    accSig,
  ].join("|");
}

export function generateDailyOutfit(options: GenerateOptions): GeneratedOutfit | null {
  const {
    wardrobe,
    designerId,
    rule,
    season,
    weather = getDefaultWeatherForSeason(season),
    styleVibe = "todos",
    profile,
    occasion,
    locked = {},
    includeOuter: allowOuter = true,
    includeCap = true,
    includeBag = true,
    includeOtherAcc = true,
    excludeSignature,
    avoidGarmentIds = [],
    dislikedPairs = [],
    savedOutfits = [],
  } = options;
  const designer = DESIGNER_MAP[designerId];

  const avoidSet = new Set(avoidGarmentIds);
  const dislikedSet = new Set(dislikedPairs);
  const savedPairSet = new Set<string>();
  for (const s of savedOutfits) {
    for (let a = 0; a < s.garmentIds.length; a++) {
      for (let b = a + 1; b < s.garmentIds.length; b++) {
        savedPairSet.add(makePairKey(s.garmentIds[a], s.garmentIds[b]));
      }
    }
  }

  const available = wardrobe.filter((g) => !g.inLaundry);
  if (available.length < 2) return null;

  const filterPool = (cat: Garment["category"]) => {
    const byCat = available.filter((g) => g.category === cat);
    if (byCat.length === 0) return [];

    const bySeason = byCat.filter((g) => matchesSeason(g, season));
    const poolSeason = bySeason.length > 0 ? bySeason : byCat;

    const byWeather = poolSeason.filter((g) => isWeatherAppropriate(g, weather));
    const poolWeather = byWeather.length > 0 ? byWeather : poolSeason;

    const byVibe =
      styleVibe === "todos"
        ? poolWeather
        : poolWeather.filter((g) => matchesStyleVibe(g, styleVibe));
    const poolVibe = byVibe.length > 0 ? byVibe : poolWeather;

    if (styleVibe === "todos") {
      const byOccasion = poolVibe.filter((g) => g.occasions.includes(occasion));
      return byOccasion.length > 0 ? byOccasion : poolVibe;
    }
    return poolVibe;
  };

  const outers = filterPool("abrigos");
  const allTops = filterPool("tops");
  const baseTops = allTops.filter((g) => {
    const group = getClosetGroup(g);
    return group === "playeras" || group === "camisas";
  });
  const lightTops = allTops.filter((g) => {
    const group = getClosetGroup(g);
    if (group === "playeras" || group === "camisas") return true;
    const text = `${g.type} ${g.name}`.toLowerCase();
    const isSudadera = text.includes("sudadera") || text.includes("hoodie") || text.includes("fleece");
    if (isSudadera) return false;
    return getGarmentWarmth(g) <= 2;
  });

  const allBottoms = filterPool("inferiores");
  const nonPantsBottoms = allBottoms.filter((g) => getClosetGroup(g) !== "pants");
  const bottoms =
    styleVibe === "deportivo" || nonPantsBottoms.length === 0
      ? allBottoms
      : nonPantsBottoms;

  const dresses = filterPool("vestidos");
  const shoesPool = filterPool("calzado");
  const accessories = filterPool("accesorios");
  const capPool = accessories.filter((g) => getAccessoryKind(g) === "cap");
  const bagPool = accessories.filter((g) => getAccessoryKind(g) === "bag");
  const otherAccPool = accessories.filter((g) => getAccessoryKind(g) === "other");

  const canUseDress =
    locked.dress != null ||
    (dresses.length > 0 && !locked.top && !locked.bottom && Math.random() < 0.22);

  const candidates: GeneratedOutfit[] = [];
  const seenSignatures = new Set<string>();
  const iterations = 140;

  for (let i = 0; i < iterations; i++) {
    const useDress =
      locked.dress != null
        ? true
        : locked.top != null || locked.bottom != null
          ? false
          : canUseDress && i % 4 === 0;

    const slots: GeneratedOutfit["slots"] = {};
    const anchors: Garment[] = [];

    if (locked.bottom) {
      slots.bottom = locked.bottom;
      anchors.push(locked.bottom);
    }
    if (locked.top) {
      slots.top = locked.top;
      anchors.push(locked.top);
    }
    if (locked.outer) {
      slots.outer = locked.outer;
      anchors.push(locked.outer);
    }
    if (locked.shoes) {
      slots.shoes = locked.shoes;
      anchors.push(locked.shoes);
    }

    const shouldIncludeOuter =
      locked.outer != null ||
      (allowOuter &&
        outers.length > 0 &&
        weather !== "calor" &&
        (weather === "frio"
          ? Math.random() < 0.85
          : weather === "fresco"
            ? Math.random() < 0.6
            : Math.random() < 0.35));

    if (useDress && dresses.length > 0) {
      slots.dress = locked.dress ?? pickCompatiblePartner(anchors, dresses, designer, 4);
      anchors.push(slots.dress);
    } else {
      if (!slots.bottom && bottoms.length > 0) {
        slots.bottom =
          anchors.length > 0
            ? pickCompatiblePartner(anchors, bottoms, designer, 5)
            : pickRandom(bottoms);
        anchors.push(slots.bottom);
      }
      if (!slots.top) {
        const topCandidates = shouldIncludeOuter
          ? baseTops.length > 0
            ? baseTops
            : allTops
          : weather === "calor" || weather === "templado"
            ? baseTops.length > 0 && Math.random() < 0.85
              ? baseTops
              : lightTops.length > 0
                ? lightTops
                : baseTops.length > 0
                  ? baseTops
                  : allTops
            : baseTops.length > 0 && Math.random() < 0.7
              ? baseTops
              : lightTops.length > 0
                ? lightTops
                : allTops;

        if (topCandidates.length > 0) {
          slots.top = pickCompatiblePartner(anchors, topCandidates, designer, 6);
          anchors.push(slots.top);
        }
      }
    }

    if (shouldIncludeOuter && !slots.outer && outers.length > 0) {
      slots.outer = pickCompatiblePartner(anchors, outers, designer, 5);
      anchors.push(slots.outer);
    }

    if (!slots.shoes && shoesPool.length > 0) {
      slots.shoes = pickCompatiblePartner(anchors, shoesPool, designer, 4);
      anchors.push(slots.shoes);
    }

    const chosenAccessories: Garment[] = [...(locked.accessories ?? [])];
    const hasLockedKind = (kind: "cap" | "bag" | "other") =>
      chosenAccessories.some((a) => getAccessoryKind(a) === kind);

    if (includeCap && !hasLockedKind("cap") && capPool.length > 0 && Math.random() < 0.45) {
      chosenAccessories.push(pickCompatiblePartner(anchors, capPool, designer, 4));
    }
    if (includeBag && !hasLockedKind("bag") && bagPool.length > 0 && Math.random() < 0.35) {
      chosenAccessories.push(pickCompatiblePartner(anchors, bagPool, designer, 3));
    }
    if (includeOtherAcc && !hasLockedKind("other") && otherAccPool.length > 0 && Math.random() < 0.3) {
      chosenAccessories.push(pickCompatiblePartner(anchors, otherAccPool, designer, 3));
    }
    if (chosenAccessories.length > 0) {
      slots.accessories = chosenAccessories;
    }

    const sig = buildOutfitSignature(slots);
    if (excludeSignature && sig === excludeSignature && i < iterations - 10) {
      continue;
    }
    if (seenSignatures.has(sig) && i < iterations - 10) {
      continue;
    }
    seenSignatures.add(sig);

    const pieces = [
      slots.outer,
      slots.top,
      slots.bottom,
      slots.dress,
      slots.shoes,
      ...(slots.accessories ?? []),
    ].filter((g): g is Garment => Boolean(g));

    if (pieces.length === 0) continue;

    const score = scoreOutfit(pieces, designer, rule, season, {
      slots,
      weather,
      styleVibe,
      profile,
      occasion,
    });

    // Apply rotation, disliked-pairs & saved-outfit learning adjustments
    let preferenceDelta = 0;
    const candidatePairs = extractMainOutfitPairs(slots);
    for (const pk of candidatePairs) {
      if (dislikedSet.has(pk)) preferenceDelta -= 28;
      else if (savedPairSet.has(pk)) preferenceDelta += 3;
    }
    const lockedIds = new Set(
      [locked.outer, locked.top, locked.bottom, locked.dress, locked.shoes]
        .filter((g): g is Garment => Boolean(g))
        .map((g) => g.id)
    );
    for (const g of [slots.bottom, slots.shoes, slots.outer]) {
      if (g && !lockedIds.has(g.id) && avoidSet.has(g.id)) {
        preferenceDelta -= 7;
      }
    }

    const adjustedScore = {
      ...score,
      total: Math.max(35, Math.min(99, Math.round(score.total + preferenceDelta))),
    };

    candidates.push({
      id: `outfit-${Date.now()}-${i}`,
      date: new Date().toISOString(),
      designerId,
      ruleRequested: rule,
      season,
      weather,
      styleVibe,
      occasion,
      slots,
      score: adjustedScore,
    });
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.score.total - a.score.total);
  const bestScore = candidates[0].score.total;
  const topSlice = candidates
    .filter((c) => c.score.total >= bestScore - 3)
    .slice(0, 4);
  return topSlice[Math.floor(Math.random() * topSlice.length)];
}
