import { DESIGNER_MAP } from "@/data/designers";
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
  accessory?: Garment;
};

interface GenerateOptions {
  wardrobe: Garment[];
  designerId: DesignerHouseId;
  rule: HarmonyRule;
  season: Season;
  occasion: Occasion;
  locked?: LockedSlots;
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
  return [
    slots.outer?.id ?? "-",
    slots.top?.id ?? "-",
    slots.bottom?.id ?? "-",
    slots.dress?.id ?? "-",
    slots.shoes?.id ?? "-",
    slots.accessory?.id ?? "-",
  ].join("|");
}

export function generateDailyOutfit(options: GenerateOptions): GeneratedOutfit | null {
  const { wardrobe, designerId, rule, season, occasion, locked = {}, excludeSignature } = options;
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

    const includeOuter =
      locked.outer != null ||
      (outers.length > 0 && (season === "otono" || season === "invierno" || Math.random() < 0.72));
    if (includeOuter && outers.length > 0) {
      slots.outer = locked.outer ?? pickRandomWeighted(outers, 1)[0];
    }

    const includeAccessory =
      locked.accessory != null || (accessories.length > 0 && Math.random() < 0.85);
    if (includeAccessory && accessories.length > 0) {
      slots.accessory = locked.accessory ?? pickRandomWeighted(accessories, 1)[0];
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
      slots.accessory,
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
