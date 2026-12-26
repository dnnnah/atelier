export type Category =
  | "abrigos"
  | "tops"
  | "inferiores"
  | "vestidos"
  | "calzado"
  | "accesorios";

export type ClosetGroup =
  | "playeras"
  | "camisas"
  | "sueteres"
  | "sobrecamisas"
  | "chamarras"
  | "pantalones"
  | "pants"
  | "shorts"
  | "calzado"
  | "gorras"
  | "bolsas";

export const CLOSET_GROUP_LABELS: Record<ClosetGroup, string> = {
  playeras: "Playeras",
  camisas: "Camisas",
  sueteres: "Suéteres y Sudaderas",
  sobrecamisas: "Sobrecamisas",
  chamarras: "Chamarras y Chalecos",
  pantalones: "Pantalones",
  pants: "Pants",
  shorts: "Shorts y Jorts",
  calzado: "Calzado",
  gorras: "Gorras y Paliacates",
  bolsas: "Bolsas",
};

export const CLOSET_GROUP_ORDER: ClosetGroup[] = [
  "playeras",
  "camisas",
  "sueteres",
  "sobrecamisas",
  "chamarras",
  "pantalones",
  "pants",
  "shorts",
  "calzado",
  "gorras",
  "bolsas",
];

export type Season = "primavera" | "verano" | "otono" | "invierno" | "todo";

export type WeatherCondition = "frio" | "fresco" | "templado" | "calor";

export type GarmentStyleVibe = "casual" | "informal" | "deportivo" | "arreglado";

export type StyleVibe = "todos" | GarmentStyleVibe;

export type GarmentPattern = "liso" | "estampado" | "cuadros" | "rayas";

export type SkinUndertone = "calido" | "frio" | "neutro";

export type ContrastLevel = "bajo" | "medio" | "alto";

export type HeightProfile = "bajo" | "medio" | "alto";

export type VisualGoal = "equilibrar" | "alargar" | "hombros";

export interface StyleProfile {
  enabled: boolean;
  undertone: SkinUndertone;
  contrast: ContrastLevel;
  height: HeightProfile;
  goal: VisualGoal;
}

export const DEFAULT_STYLE_PROFILE: StyleProfile = {
  enabled: true,
  undertone: "neutro",
  contrast: "medio",
  height: "medio",
  goal: "equilibrar",
};

export const SKIN_UNDERTONE_LABELS: Record<SkinUndertone, string> = {
  calido: "Cálido (dorado / tierra)",
  frio: "Frío (rosado / azulado)",
  neutro: "Neutro / Oliva",
};

export const CONTRAST_LEVEL_LABELS: Record<ContrastLevel, string> = {
  bajo: "Bajo (tonos suaves)",
  medio: "Medio (equilibrado)",
  alto: "Alto (blanco y negro / marcados)",
};

export const HEIGHT_PROFILE_LABELS: Record<HeightProfile, string> = {
  bajo: "Baja (<1.70 m)",
  medio: "Media (1.70–1.80 m)",
  alto: "Alta (>1.80 m)",
};

export const VISUAL_GOAL_LABELS: Record<VisualGoal, string> = {
  equilibrar: "Equilibrar silueta",
  alargar: "Alargar piernas / estatura",
  hombros: "Dar estructura arriba",
};

export type Occasion = "diario" | "oficina" | "noche" | "casual";

export type Temperature = "calido" | "frio" | "neutro";

export type ColorFamily =
  | "negro"
  | "blanco"
  | "crema"
  | "gris"
  | "azul"
  | "marino"
  | "marron"
  | "beige"
  | "verde"
  | "rojo"
  | "amarillo"
  | "rosa"
  | "morado"
  | "naranja";

export type SilhouetteKey =
  | "coat"
  | "trench"
  | "blazer"
  | "leather-jacket"
  | "shirt"
  | "sweater"
  | "tshirt"
  | "blouse"
  | "cardigan"
  | "trouser"
  | "jeans"
  | "skirt"
  | "shorts"
  | "dress"
  | "jumpsuit"
  | "loafer"
  | "boot"
  | "sneaker"
  | "heel"
  | "bag"
  | "cap"
  | "scarf"
  | "belt";

export type Material =
  | "Algodón"
  | "Algodón popelín"
  | "Lana"
  | "Lana merino"
  | "Cashmere"
  | "Seda"
  | "Lino"
  | "Cuero"
  | "Ante"
  | "Denim"
  | "Punto"
  | "Satén"
  | "Tweed"
  | "Gabardina técnica";

export type HarmonyRule =
  | "auto"
  | "60-30-10"
  | "monocromatico"
  | "analogo"
  | "complementario"
  | "neutro-acento";

export type DesignerHouseId =
  | "libre"
  | "stussy-carhartt"
  | "aime-leon-dore"
  | "essentials-kith"
  | "supreme-palace"
  | "dark-street"
  | "jjjjound";

export interface Garment {
  id: string;
  name: string;
  category: Category;
  closetGroup?: ClosetGroup;
  type: string;
  silhouette: SilhouetteKey;
  material: Material;
  colorName: string;
  colorHex: string;
  colorFamily: ColorFamily;
  temperature: Temperature;
  seasons: Season[];
  occasions: Occasion[];
  styleVibes?: GarmentStyleVibe[];
  pattern?: GarmentPattern;
  brand?: string;
  fit?: string;
  size?: string;
  notes?: string;
  photoUrl?: string;
  backPhotoUrl?: string;
  inLaundry?: boolean;
  wearCount: number;
  createdAt: string;
}

export interface OutfitScoreBreakdown {
  total: number;
  harmonyType: Exclude<HarmonyRule, "auto" | "60-30-10">;
  harmonyLabel: string;
  rule603010: {
    dominant: { garmentId: string; colorHex: string; colorName: string; pct: 60 };
    secondary: { garmentId: string; colorHex: string; colorName: string; pct: 30 };
    accent?: { garmentId: string; colorHex: string; colorName: string; pct: 10 };
  };
  undertoneStatus: "coherente" | "mixto-equilibrado" | "tension-creativa";
  textureCount: number;
  designerMatch: number;
  stylistNote: string;
  stylingTips?: string[];
}

export interface GeneratedOutfit {
  id: string;
  date: string;
  designerId: DesignerHouseId;
  ruleRequested: HarmonyRule;
  season: Season;
  weather?: WeatherCondition;
  styleVibe?: StyleVibe;
  occasion: Occasion;
  slots: {
    outer?: Garment;
    top?: Garment;
    bottom?: Garment;
    dress?: Garment;
    shoes?: Garment;
    accessories?: Garment[];
  };
  score: OutfitScoreBreakdown;
}

export interface SavedOutfit {
  id: string;
  savedAt: string;
  label: string;
  designerId: DesignerHouseId;
  harmonyLabel: string;
  score: number;
  garmentIds: string[];
  colors: { hex: string; name: string; pct: number }[];
  stylistNote: string;
}

export interface DesignerHouse {
  id: DesignerHouseId;
  name: string;
  origin: string;
  creativeFocus: string;
  tagline: string;
  philosophy: string;
  colorRules: string[];
  stylingRules: string[];
  signatureMaterials: Material[];
  preferredHarmonies: Exclude<HarmonyRule, "auto" | "60-30-10">[];
  allowCreativeClash: boolean;
  palette: {
    name: string;
    hex: string;
    role: "60% base" | "30% medio" | "10% acento";
  }[];
  preferredFamilies: ColorFamily[];
  accentFamilies: ColorFamily[];
  seasonAffinity: Season[];
}

export const CATEGORY_LABELS: Record<Category, string> = {
  abrigos: "Abrigos y Chaquetas",
  tops: "Tops y Camisas",
  inferiores: "Pantalones y Faldas",
  vestidos: "Vestidos y Monos",
  calzado: "Calzado",
  accesorios: "Bolsos y Accesorios",
};

export const CATEGORY_SHORT_LABELS: Record<Category, string> = {
  abrigos: "Abrigos",
  tops: "Tops",
  inferiores: "Inferiores",
  vestidos: "Vestidos",
  calzado: "Calzado",
  accesorios: "Accesorios",
};

export const SEASON_LABELS: Record<Season, string> = {
  primavera: "Primavera",
  verano: "Verano",
  otono: "Otoño",
  invierno: "Invierno",
  todo: "Todo el año",
};

export const WEATHER_LABELS: Record<WeatherCondition, string> = {
  frio: "Frío (<15°C)",
  fresco: "Fresco (15-21°C)",
  templado: "Templado (21-26°C)",
  calor: "Calor (>26°C)",
};

export const STYLE_VIBE_LABELS: Record<StyleVibe, string> = {
  todos: "Cualquier vibra",
  casual: "Casual",
  informal: "Informal / Urbano",
  deportivo: "Deportivo",
  arreglado: "Arreglado / Smart",
};

export const OCCASION_LABELS: Record<Occasion, string> = {
  diario: "Diario",
  oficina: "Oficina",
  noche: "Noche",
  casual: "Casual",
};

export const TEMPERATURE_LABELS: Record<Temperature, string> = {
  calido: "Cálido",
  frio: "Frío",
  neutro: "Neutro",
};

export const COLOR_FAMILY_LABELS: Record<ColorFamily, string> = {
  negro: "Negro",
  blanco: "Blanco",
  crema: "Crema / Crudo",
  gris: "Gris",
  azul: "Azul",
  marino: "Marino",
  marron: "Marrón / Chocolate",
  beige: "Beige / Camel",
  verde: "Verde / Oliva",
  rojo: "Rojo / Borgoña",
  amarillo: "Amarillo / Mantequilla",
  rosa: "Rosa",
  morado: "Morado",
  naranja: "Naranja / Terracota",
};

export const MATERIALS: Material[] = [
  "Algodón",
  "Algodón popelín",
  "Lana",
  "Lana merino",
  "Cashmere",
  "Seda",
  "Lino",
  "Cuero",
  "Ante",
  "Denim",
  "Punto",
  "Satén",
  "Tweed",
  "Gabardina técnica",
];

export const GARMENT_TYPES_BY_CATEGORY: Record<
  Category,
  { type: string; silhouette: SilhouetteKey }[]
> = {
  abrigos: [
    { type: "Abrigo de lana", silhouette: "coat" },
    { type: "Gabardina / Trench", silhouette: "trench" },
    { type: "Blazer estructurado", silhouette: "blazer" },
    { type: "Chaqueta de cuero", silhouette: "leather-jacket" },
  ],
  tops: [
    { type: "Camisa", silhouette: "shirt" },
    { type: "Suéter / Jersey", silhouette: "sweater" },
    { type: "Camiseta", silhouette: "tshirt" },
    { type: "Blusa", silhouette: "blouse" },
    { type: "Cárdigan", silhouette: "cardigan" },
  ],
  inferiores: [
    { type: "Pantalón sastre", silhouette: "trouser" },
    { type: "Jeans / Vaquero", silhouette: "jeans" },
    { type: "Falda midi", silhouette: "skirt" },
    { type: "Shorts / Bermudas", silhouette: "shorts" },
  ],
  vestidos: [
    { type: "Vestido midi", silhouette: "dress" },
    { type: "Mono sastre", silhouette: "jumpsuit" },
  ],
  calzado: [
    { type: "Mocasines", silhouette: "loafer" },
    { type: "Botines", silhouette: "boot" },
    { type: "Tenis minimalistas", silhouette: "sneaker" },
    { type: "Tacón / Slingback", silhouette: "heel" },
  ],
  accesorios: [
    { type: "Gorra", silhouette: "cap" },
    { type: "Paliacate / Bandana", silhouette: "scarf" },
    { type: "Bolso de mano", silhouette: "bag" },
    { type: "Pañuelo / Bufanda", silhouette: "scarf" },
    { type: "Cinturón", silhouette: "belt" },
  ],
};

export const HARMONY_LABELS: Record<HarmonyRule, string> = {
  auto: "Automática",
  "60-30-10": "Regla 60-30-10",
  monocromatico: "Tonal / Monocromático",
  analogo: "Análogo",
  complementario: "Complementario",
  "neutro-acento": "Neutro + Acento",
};
