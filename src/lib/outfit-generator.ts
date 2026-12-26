import { DESIGNER_MAP } from "@/data/designers";
import { getAccessoryKind } from "@/lib/closet-groups";
import { matchesSeason, scoreOutfit } from "@/lib/color-engine";
import {
  DesignerHouseId,
  Garment,
  GeneratedOutfit,
  HarmonyRule,
  Occasion,
  Season,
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
  occasion: Occasion;
  locked?: LockedSlots;
  includeOuter?: boolean;
  includeCap?: boolean;
  includeBag?: boolean;
  includeOtherAcc?: boolean;
  excludeSignature?: string;
}

function pickRandomWeighted<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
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
    occasion,
    locked = {},
    includeOuter: allowOuter = true,
    includeCap = true,
    includeBag = true,
    includeOtherAcc = true,
    excludeSignature,
  } = options;
  const designer = DESIGNER_MAP[designerId];

  const available = wardrobe.filter((g) => !g.inLaundry);
  if (available.length < 2) return null;

  const filterPool = (cat: Garment["category"]) => {
    const byCat = available.filter((g) => g.category === cat);
    if (byCat.length === 0) return [];
    const bySeason = byCat.filter((g) => matchesSeason(g, season));
    const poolSeason = bySeason.length > 0 ? bySeason : byCat;
    const byOccasion = poolSeason.filter((g) => g.occasions.includes(occasion));
    return byOccasion.length > 0 ? byOccasion : poolSeason;
  };

  const outers = filterPool("abrigos");
  const tops = filterPool("tops");
  const bottoms = filterPool("inferiores");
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
  const iterations = 65;

  for (let i = 0; i < iterations; i++) {
    const useDress =
      locked.dress != null
        ? true
        : locked.top != null || locked.bottom != null
          ? false
          : canUseDress && i % 3 === 0;

    const slots: GeneratedOutfit["slots"] = {};

    if (locked.shoes) {
      slots.shoes = locked.shoes;
    } else if (shoesPool.length > 0) {
      slots.shoes = pickRandomWeighted(shoesPool, 1)[0];
    }

    if (useDress && dresses.length > 0) {
      slots.dress = locked.dress ?? pickRandomWeighted(dresses, 1)[0];
    } else {
      if (locked.top) {
        slots.top = locked.top;
      } else if (tops.length > 0) {
        slots.top = pickRandomWeighted(tops, 1)[0];
      }
      if (locked.bottom) {
        slots.bottom = locked.bottom;
      } else if (bottoms.length > 0) {
        slots.bottom = pickRandomWeighted(bottoms, 1)[0];
      }
    }

    const shouldIncludeOuter =
      locked.outer != null ||
      (allowOuter &&
        outers.length > 0 &&
        (season === "otono" || season === "invierno" || Math.random() < 0.72));
    if (shouldIncludeOuter && outers.length > 0) {
      slots.outer = locked.outer ?? pickRandomWeighted(outers, 1)[0];
    }

    const chosenAccessories: Garment[] = [...(locked.accessories ?? [])];
    const hasLockedKind = (kind: "cap" | "bag" | "other") =>
      chosenAccessories.some((a) => getAccessoryKind(a) === kind);

    if (includeCap && !hasLockedKind("cap") && capPool.length > 0) {
      chosenAccessories.push(pickRandomWeighted(capPool, 1)[0]);
    }
    if (includeBag && !hasLockedKind("bag") && bagPool.length > 0) {
      chosenAccessories.push(pickRandomWeighted(bagPool, 1)[0]);
    }
    if (includeOtherAcc && !hasLockedKind("other") && otherAccPool.length > 0) {
      chosenAccessories.push(pickRandomWeighted(otherAccPool, 1)[0]);
    }
    if (chosenAccessories.length > 0) {
      slots.accessories = chosenAccessories;
    }

    const sig = buildOutfitSignature(slots);
    if (excludeSignature && sig === excludeSignature && i < iterations - 5) {
      continue;
    }

    const pieces = [
      slots.outer,
      slots.top,
      slots.bottom,
      slots.dress,
      slots.shoes,
      ...(slots.accessories ?? []),
    ].filter((g): g is Garment => Boolean(g));

    if (pieces.length === 0) continue;

    const score = scoreOutfit(pieces, designer, rule, season);
    candidates.push({
      id: `outfit-${Date.now()}-${i}`,
      date: new Date().toISOString(),
      designerId,
      ruleRequested: rule,
      season,
      occasion,
      slots,
      score,
    });
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.score.total - a.score.total);
  // Add gentle randomness among top 6 so pressing "Nuevo look" feels curated & fresh
  const topSlice = candidates.slice(0, Math.min(6, candidates.length));
  return topSlice[Math.floor(Math.random() * topSlice.length)];
}
