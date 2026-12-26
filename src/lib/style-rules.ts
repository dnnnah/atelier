import { getAccessoryKind, getClosetGroup } from "@/lib/closet-groups";
import { hexToHsl, hueDistance, isNeutralGarment } from "@/lib/color-engine";
import {
  Garment,
  GarmentPattern,
  GarmentStyleVibe,
  GeneratedOutfit,
  Occasion,
  Season,
  StyleProfile,
  StyleVibe,
  WeatherCondition,
} from "@/types/closet";

export function makePairKey(aId: string, bId: string): string {
  return aId < bId ? `${aId}|${bId}` : `${bId}|${aId}`;
}

export function extractMainOutfitPairs(slots: GeneratedOutfit["slots"]): string[] {
  const main = [slots.outer, slots.top, slots.bottom, slots.dress, slots.shoes].filter(
    (g): g is Garment => Boolean(g)
  );
  const pairs: string[] = [];
  for (let i = 0; i < main.length; i++) {
    for (let j = i + 1; j < main.length; j++) {
      pairs.push(makePairKey(main[i].id, main[j].id));
    }
  }
  return pairs;
}

export function getDefaultWeatherForSeason(season: Season): WeatherCondition {
  switch (season) {
    case "invierno":
      return "frio";
    case "otono":
      return "fresco";
    case "verano":
      return "calor";
    case "primavera":
    case "todo":
    default:
      return "templado";
  }
}

export function getGarmentPattern(g: Garment): GarmentPattern {
  if (g.pattern) return g.pattern;
  const text = `${g.name} ${g.notes ?? ""}`.toLowerCase();
  if (text.includes("cuadro")) return "cuadros";
  if (text.includes("raya")) return "rayas";
  if (
    text.includes("estampado") ||
    text.includes("gráfico") ||
    text.includes("grafico") ||
    text.includes("halftone") ||
    text.includes("camuflaje") ||
    text.includes("greatness") ||
    text.includes("club member") ||
    text.includes("gato")
  ) {
    return "estampado";
  }
  return "liso";
}

export function isGraphicOrPatterned(g: Garment): boolean {
  return getGarmentPattern(g) !== "liso";
}

/**
 * 1 = ligero (playeras, camisas, shorts, lino)
 * 2 = medio (sobrecamisas, suéter ligero, pantalones, jeans)
 * 3 = abrigador (chamarras, abrigos, chalecos, sudaderas gruesas, tortuga, pants felpa)
 */
export function getGarmentWarmth(g: Garment): 1 | 2 | 3 {
  const group = getClosetGroup(g);
  const text = `${g.type} ${g.name} ${g.notes ?? ""}`.toLowerCase();

  if (group === "shorts" || group === "playeras" || group === "camisas") {
    return 1;
  }
  if (group === "chamarras") {
    return 3;
  }
  if (group === "sobrecamisas") {
    return 2;
  }
  if (group === "sueteres") {
    if (
      text.includes("tortuga") ||
      text.includes("sudadera") ||
      text.includes("hoodie") ||
      text.includes("felpa") ||
      g.material === "Lana" ||
      g.material === "Lana merino" ||
      g.material === "Cashmere"
    ) {
      return 3;
    }
    return 2;
  }
  if (group === "pants") {
    return text.includes("felpa") ? 3 : 2;
  }
  if (group === "pantalones") {
    return 2;
  }
  return 1;
}

export function getGarmentStyleVibes(g: Garment): GarmentStyleVibe[] {
  if (g.styleVibes && g.styleVibes.length > 0) return g.styleVibes;

  const group = getClosetGroup(g);
  const text = `${g.type} ${g.name} ${g.notes ?? ""}`.toLowerCase();
  const fit = (g.fit ?? "").toLowerCase();
  const vibes = new Set<GarmentStyleVibe>();

  switch (group) {
    case "pants":
      vibes.add("deportivo");
      vibes.add("informal");
      break;
    case "camisas":
      vibes.add("arreglado");
      vibes.add("casual");
      break;
    case "shorts":
      if (g.material === "Lino") {
        vibes.add("casual");
        vibes.add("arreglado");
      } else if (text.includes("jort")) {
        vibes.add("informal");
        vibes.add("casual");
      } else {
        vibes.add("deportivo");
        vibes.add("casual");
        vibes.add("informal");
      }
      break;
    case "playeras":
      vibes.add("casual");
      if (fit.includes("slim") || (!isGraphicOrPatterned(g) && !fit.includes("cropped"))) {
        vibes.add("arreglado");
      }
      if (fit.includes("cropped") || isGraphicOrPatterned(g) || fit.includes("oversize")) {
        vibes.add("informal");
      }
      if (!isGraphicOrPatterned(g) && (g.colorFamily === "negro" || g.colorFamily === "blanco" || g.colorFamily === "gris")) {
        vibes.add("deportivo");
      }
      break;
    case "sueteres":
      if (text.includes("sudadera") || text.includes("hoodie")) {
        vibes.add("informal");
        vibes.add("deportivo");
        if (text.includes("half-zip") || !isGraphicOrPatterned(g)) {
          vibes.add("casual");
        }
      } else {
        vibes.add("casual");
        vibes.add("arreglado");
      }
      break;
    case "sobrecamisas":
      vibes.add("casual");
      if (isGraphicOrPatterned(g)) {
        vibes.add("informal");
      } else {
        vibes.add("arreglado");
      }
      break;
    case "chamarras":
      vibes.add("casual");
      if (text.includes("north face") || text.includes("puffer") || text.includes("rompevientos") || text.includes("deport")) {
        vibes.add("deportivo");
        vibes.add("informal");
      } else if (text.includes("chaleco")) {
        vibes.add("informal");
        vibes.add("casual");
      } else {
        vibes.add("arreglado");
        vibes.add("informal");
      }
      break;
    case "pantalones":
      vibes.add("casual");
      if (fit.includes("recto") || fit.includes("slim")) {
        vibes.add("arreglado");
      }
      if (fit.includes("baggy") || fit.includes("balloon") || fit.includes("wide") || text.includes("cargo")) {
        vibes.add("informal");
      }
      break;
    case "calzado":
      if (text.includes("easy rider") || text.includes("runner")) {
        vibes.add("deportivo");
        vibes.add("casual");
      } else if (text.includes("samba")) {
        vibes.add("casual");
        vibes.add("arreglado");
        vibes.add("informal");
      } else if (text.includes("timberland")) {
        vibes.add("casual");
        vibes.add("arreglado");
        vibes.add("informal");
      } else {
        vibes.add("casual");
        vibes.add("informal");
      }
      break;
    case "gorras":
      if (text.includes("paliacate") || text.includes("bandana")) {
        vibes.add("informal");
      } else {
        vibes.add("casual");
        vibes.add("informal");
        vibes.add("deportivo");
      }
      break;
    case "bolsas":
      if (text.includes("nike")) {
        vibes.add("deportivo");
        vibes.add("casual");
        vibes.add("informal");
      } else {
        vibes.add("arreglado");
        vibes.add("casual");
      }
      break;
  }

  if (g.occasions.includes("oficina") || g.occasions.includes("noche")) {
    vibes.add("arreglado");
  }
  if (vibes.size === 0) {
    vibes.add("casual");
  }

  return Array.from(vibes);
}

export function matchesStyleVibe(g: Garment, vibe: StyleVibe): boolean {
  if (vibe === "todos") return true;
  return getGarmentStyleVibes(g).includes(vibe);
}

export function isWeatherAppropriate(g: Garment, weather: WeatherCondition): boolean {
  const group = getClosetGroup(g);
  const warmth = getGarmentWarmth(g);

  if (weather === "frio") {
    if (group === "shorts") return false;
    return true;
  }
  if (weather === "fresco") {
    if (group === "shorts") return false;
    return true;
  }
  if (weather === "calor") {
    if (group === "chamarras" || group === "sobrecamisas") return false;
    if (warmth >= 3 && g.category !== "calzado" && g.category !== "accesorios") return false;
    return true;
  }
  // templado
  if (group === "chamarras" && warmth >= 3) return false;
  return true;
}

function isVoluminousFit(fit?: string): boolean {
  const f = (fit ?? "").toLowerCase();
  return (
    f.includes("baggy") ||
    f.includes("wide") ||
    f.includes("balloon") ||
    f.includes("oversize") ||
    f.includes("amplio")
  );
}

function isFittedFit(fit?: string): boolean {
  const f = (fit ?? "").toLowerCase();
  return f.includes("slim") || f.includes("cropped") || f.includes("recto");
}

export interface StylingEvaluation {
  adjustment: number;
  reasons: string[];
  tips: string[];
}

export function evaluateOutfitStyling(
  pieces: Garment[],
  slots: GeneratedOutfit["slots"],
  weather: WeatherCondition,
  styleVibe: StyleVibe,
  profile?: StyleProfile,
  occasion?: Occasion
): StylingEvaluation {
  let adjustment = 0;
  const reasons: string[] = [];
  const tips: string[] = [];

  const outer = slots.outer;
  const top = slots.top;
  const bottom = slots.bottom;
  const shoes = slots.shoes;
  const accessories = slots.accessories ?? [];

  // 1. Clima
  if (weather === "calor") {
    if (outer) {
      adjustment -= getGarmentWarmth(outer) >= 3 ? 22 : 12;
    }
    if (top && getGarmentWarmth(top) >= 3) {
      adjustment -= 16;
    }
    if (bottom && getClosetGroup(bottom) === "shorts") {
      adjustment += 6;
      reasons.push("Fresco para calor");
    }
    if (pieces.some((g) => g.material === "Lino" || g.material === "Algodón")) {
      adjustment += 3;
    }
  } else if (weather === "frio") {
    if (bottom && getClosetGroup(bottom) === "shorts") {
      adjustment -= 26;
    }
    const topWarmth = top ? getGarmentWarmth(top) : 1;
    if (!outer && topWarmth < 3) {
      adjustment -= 14;
    } else if (outer && top) {
      adjustment += 7;
      reasons.push("Capas ideales para frío");
    }
  } else if (weather === "fresco") {
    if (bottom && getClosetGroup(bottom) === "shorts") {
      adjustment -= 12;
    }
    if (outer || (top && getGarmentWarmth(top) >= 2)) {
      adjustment += 5;
      reasons.push("Abrigo justo para clima fresco");
    }
  } else if (weather === "templado") {
    if (outer && getGarmentWarmth(outer) >= 3) {
      adjustment -= 8;
    }
  }

  // 2. Registro / Vibra de estilo
  const mainPieces = [outer, top, bottom, slots.dress, shoes].filter((g): g is Garment =>
    Boolean(g)
  );

  if (styleVibe !== "todos" && mainPieces.length > 0) {
    const matches = mainPieces.filter((g) => matchesStyleVibe(g, styleVibe)).length;
    const mismatches = mainPieces.length - matches;
    if (mismatches === 0) {
      adjustment += 9;
    } else {
      adjustment -= mismatches * 11;
    }
  }

  // Ocasión (oficina / noche)
  if (occasion === "oficina") {
    for (const g of mainPieces) {
      const grp = getClosetGroup(g);
      if (grp === "pants" || grp === "shorts") adjustment -= 18;
      if (g.occasions.includes("oficina") || matchesStyleVibe(g, "arreglado")) adjustment += 3;
    }
  } else if (occasion === "noche") {
    for (const g of mainPieces) {
      const grp = getClosetGroup(g);
      if (grp === "pants") adjustment -= 16;
      if (g.occasions.includes("noche")) adjustment += 3;
      if (hexToHsl(g.colorHex).l <= 35) adjustment += 1.5;
    }
  }

  // Coherencia cruzada entre grupos (incluso en "todos")
  const topGroup = top ? getClosetGroup(top) : null;
  const bottomGroup = bottom ? getClosetGroup(bottom) : null;
  const outerGroup = outer ? getClosetGroup(outer) : null;
  const shoesText = shoes ? `${shoes.type} ${shoes.name}`.toLowerCase() : "";

  if (bottomGroup === "pants" && styleVibe !== "deportivo") {
    adjustment -= 22;
  }

  if (topGroup === "camisas" && bottomGroup === "pants") {
    adjustment -= 18;
  }
  if (bottomGroup === "pants" && shoesText.includes("timberland")) {
    adjustment -= 14;
  }
  if (bottomGroup === "pants" && accessories.some((a) => getAccessoryKind(a) === "bag" && !a.name.toLowerCase().includes("nike"))) {
    adjustment -= 9;
  }
  if (
    outerGroup === "chamarras" &&
    outer &&
    getGarmentStyleVibes(outer).includes("arreglado") &&
    !getGarmentStyleVibes(outer).includes("informal") &&
    bottomGroup === "shorts"
  ) {
    adjustment -= 14;
  }

  // Verificar si todas las piezas principales comparten al menos una vibra en común
  if (mainPieces.length >= 2) {
    const commonVibes = (["casual", "informal", "deportivo", "arreglado"] as GarmentStyleVibe[]).filter(
      (v) => mainPieces.every((g) => matchesStyleVibe(g, v))
    );
    if (commonVibes.length > 0) {
      adjustment += 5;
    }
  }

  // 3. Proporción / Fit (volumen balanceado)
  if (top && bottom) {
    const topVol = isVoluminousFit(top.fit) || topGroup === "sueteres";
    const topFit = isFittedFit(top.fit);
    const botVol = isVoluminousFit(bottom.fit);
    const botFit = isFittedFit(bottom.fit);

    if ((topFit && botVol) || (topVol && botFit)) {
      adjustment += 7;
      reasons.push("Buen contraste de volúmenes");
    } else if (topVol && botVol && styleVibe !== "informal") {
      adjustment -= 4;
    }
  }

  // 4. Lógica de capas (outer + top)
  if (outer && top) {
    const outerText = `${outer.type} ${outer.name}`.toLowerCase();
    const topText = `${top.type} ${top.name}`.toLowerCase();
    const topIsHeavyHoodie =
      topGroup === "sueteres" && (topText.includes("sudadera") || topText.includes("hoodie"));

    if (outerGroup === "sobrecamisas" && topGroup === "sueteres") {
      adjustment -= 16;
    } else if (outerGroup === "sobrecamisas" && topGroup === "playeras") {
      adjustment += 6;
    } else if (outerGroup === "chamarras" && outerText.includes("chaleco") && topGroup === "sueteres") {
      adjustment += 4;
    } else if (outerGroup === "chamarras" && topIsHeavyHoodie && outer.fit?.toLowerCase().includes("slim")) {
      adjustment -= 10;
    }
  }

  // 5. Regla de gráficos / estampados
  const patternedMain = [outer, top, bottom]
    .filter((g): g is Garment => Boolean(g))
    .filter((g) => isGraphicOrPatterned(g));
  if (patternedMain.length >= 2) {
    adjustment -= 13;
  } else if (patternedMain.length === 1) {
    adjustment += 4;
  }

  // 6. Sandwich Rule (Calzado + Top/Outer/Gorra) y evitar exceso de color brillante repetido
  if (shoes) {
    const shoesNeutral = isNeutralGarment(shoes);
    const shoesHsl = hexToHsl(shoes.colorHex);

    const echoesTopOrOuter = [top, outer].some((g) => {
      if (!g) return false;
      if (g.colorFamily === shoes.colorFamily) return true;
      return hueDistance(hexToHsl(g.colorHex).h, shoesHsl.h) <= 22 && !shoesNeutral;
    });

    const cap = accessories.find((a) => getAccessoryKind(a) === "cap");
    const echoesCap =
      cap != null &&
      (cap.colorFamily === shoes.colorFamily ||
        (!shoesNeutral && hueDistance(hexToHsl(cap.colorHex).h, shoesHsl.h) <= 22));

    if (echoesTopOrOuter || echoesCap) {
      adjustment += 5;
      reasons.push("Efecto sándwich con calzado");
    }
  }

  // Penalizar 3+ piezas con el mismo color NO neutro (look de uniforme/disfraz)
  const nonNeutralCounts = new Map<string, number>();
  for (const g of pieces) {
    if (!isNeutralGarment(g)) {
      nonNeutralCounts.set(g.colorFamily, (nonNeutralCounts.get(g.colorFamily) ?? 0) + 1);
    }
  }
  for (const count of nonNeutralCounts.values()) {
    if (count >= 3) {
      adjustment -= 10;
    }
  }

  // 7. Coherencia de peso visual de materiales
  const hasSummerLinen = pieces.some((g) => g.material === "Lino");
  const hasHeavyWinter = pieces.some(
    (g) => g.material === "Lana" || g.material === "Gabardina técnica"
  );
  if (hasSummerLinen && hasHeavyWinter) {
    adjustment -= 10;
  }

  // 8. Perfil personal (colorimetría cerca del rostro, contraste y objetivo visual)
  if (profile?.enabled) {
    const facePieces = [top, outer, slots.dress].filter((g): g is Garment => Boolean(g));
    const warmFaceFamilies = new Set(["crema", "beige", "marron", "verde", "naranja", "amarillo"]);
    const coolFaceFamilies = new Set(["blanco", "negro", "gris", "marino", "azul", "morado", "rosa"]);

    if (facePieces.length > 0) {
      if (profile.undertone === "calido") {
        const warmPiece = facePieces.find(
          (g) => g.temperature === "calido" || warmFaceFamilies.has(g.colorFamily)
        );
        if (warmPiece) {
          adjustment += 5;
          tips.push(`${warmPiece.colorName} cerca del rostro favorece tu subtono cálido.`);
        } else if (facePieces.every((g) => g.temperature === "frio" && g.colorFamily === "blanco")) {
          adjustment -= 4;
        }
      } else if (profile.undertone === "frio") {
        const coolPiece = facePieces.find(
          (g) => g.temperature === "frio" || coolFaceFamilies.has(g.colorFamily)
        );
        if (coolPiece) {
          adjustment += 5;
          tips.push(`${coolPiece.colorName} cerca del rostro ilumina tu subtono frío.`);
        } else if (facePieces.every((g) => g.colorFamily === "amarillo" || g.colorFamily === "naranja")) {
          adjustment -= 4;
        }
      } else {
        // neutro
        if (facePieces.some((g) => g.temperature === "neutro" || isNeutralGarment(g))) {
          adjustment += 3;
        }
      }
    }

    // Nivel de contraste entre parte superior e inferior
    if ((top || outer) && bottom) {
      const upperL = hexToHsl((outer ?? top)!.colorHex).l;
      const lowerL = hexToHsl(bottom.colorHex).l;
      const lDiff = Math.abs(upperL - lowerL);

      if (profile.contrast === "alto") {
        if (lDiff >= 38) adjustment += 5;
        else if (lDiff < 15) adjustment -= 4;
      } else if (profile.contrast === "bajo") {
        if (lDiff <= 32) adjustment += 5;
        else if (lDiff >= 55) adjustment -= 5;
      } else {
        if (lDiff >= 16 && lDiff <= 52) adjustment += 3;
      }
    }

    // Estatura y objetivo visual
    if (profile.goal === "alargar" || profile.height === "bajo") {
      if (bottom && shoes) {
        const botL = hexToHsl(bottom.colorHex).l;
        const shoeL = hexToHsl(shoes.colorHex).l;
        if (bottom.colorFamily === shoes.colorFamily || Math.abs(botL - shoeL) <= 18) {
          adjustment += 6;
          tips.push("Pantalón y calzado en tono cercano alargan la línea de la pierna.");
        } else if (Math.abs(botL - shoeL) >= 55) {
          adjustment -= 4;
        }
      }
      if (top && (top.fit?.toLowerCase().includes("cropped") || top.fit?.toLowerCase().includes("slim"))) {
        adjustment += 3;
      }
    } else if (profile.goal === "hombros") {
      if (outer || topGroup === "sobrecamisas" || topGroup === "camisas") {
        adjustment += 4;
      }
    }
  }

  // 9. Tips accionables de estilismo ("Cómo llevarlo")
  if (outer && outerGroup === "sobrecamisas") {
    tips.push("Lleva la sobrecamisa abierta para crear una línea vertical que estiliza el torso.");
  } else if (outer && outerGroup === "chamarras") {
    tips.push("Úsala abierta o a medio cierre para dejar ver el contraste de la playera.");
  }

  if (top && bottom) {
    const topFitLower = (top.fit ?? "").toLowerCase();
    const botFitLower = (bottom.fit ?? "").toLowerCase();
    if (topFitLower.includes("cropped") && (botFitLower.includes("baggy") || botFitLower.includes("wide") || botFitLower.includes("balloon"))) {
      tips.push("El corte cropped arriba marca el tercio superior y equilibra el volumen del pantalón.");
    } else if (
      topGroup === "playeras" &&
      !topFitLower.includes("cropped") &&
      (botFitLower.includes("recto") || botFitLower.includes("slim") || bottom.name.toLowerCase().includes("sastre"))
    ) {
      tips.push("Haz un french tuck (faja solo el frente) para definir cintura y mejorar la proporción 1/3–2/3.");
    }
  }

  if (shoes && bottom && bottomGroup === "pantalones") {
    const botFitLower = (bottom.fit ?? "").toLowerCase();
    if (botFitLower.includes("recto") && (shoesText.includes("samba") || shoesText.includes("campus"))) {
      tips.push("Un doblez ligero en el bajo del pantalón limpia la caída sobre los tenis.");
    }
  }

  return { adjustment, reasons, tips: Array.from(new Set(tips)).slice(0, 3) };
}
