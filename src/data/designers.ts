import { DesignerHouse, DesignerHouseId } from "@/types/closet";

export const DESIGNER_HOUSES: DesignerHouse[] = [
  {
    id: "libre",
    name: "Estudio Libre",
    origin: "Reglas de estilismo profesional",
    creativeFocus: "Armonía cromática universal · 60-30-10",
    tagline: "Equilibrio puro entre proporción, temperatura y textura.",
    philosophy:
      "Combina cualquier prenda de tu armario priorizando la regla áurea 60-30-10, la coherencia de subtonos (cálido con cálido, frío con frío) y el contraste de materiales.",
    colorRules: [
      "60% color base dominante (abrigo, pantalón o vestido).",
      "30% color secundario que aporta profundidad y estructura.",
      "10% acento intencional en calzado, bolso o accesorio.",
    ],
    stylingRules: [
      "Limita la paleta a 2–3 familias cromáticas por conjunto.",
      "En looks monocromáticos, mezcla al menos dos texturas opuestas (mate vs. satinado o estructurado vs. fluido).",
      "Edita el look: si dudas sobre un accesorio extra, quítalo.",
    ],
    signatureMaterials: ["Lana", "Seda", "Algodón popelín", "Cuero", "Cashmere"],
    preferredHarmonies: ["monocromatico", "analogo", "neutro-acento", "complementario"],
    allowCreativeClash: false,
    palette: [
      { name: "Crudo", hex: "#F2EDE4", role: "60% base" },
      { name: "Carbón", hex: "#2E2E30", role: "30% medio" },
      { name: "Borgoña", hex: "#6B232B", role: "10% acento" },
    ],
    preferredFamilies: ["crema", "negro", "gris", "marino", "beige", "marron"],
    accentFamilies: ["rojo", "verde", "azul", "amarillo", "naranja"],
    seasonAffinity: ["primavera", "verano", "otono", "invierno", "todo"],
  },
  {
    id: "the-row",
    name: "The Row",
    origin: "Nueva York",
    creativeFocus: "Lujo silencioso y proporción arquitectónica",
    tagline: "Silencio visual, caídas impecables y neutros que absorben la luz.",
    philosophy:
      "Cero logotipos y máxima disciplina cromática. Sustituye el negro duro por espresso, carbón y marfil cálido; la riqueza nace del contraste táctil entre cashmere, seda seca y cuero liso.",
    colorRules: [
      "Base estricta de neutros orgánicos: espresso, piedra, marfil y negro suave.",
      "Evita colores estridentes; los acentos se expresan en tono y materia.",
      "Prefiere el monocromo tonal con sutiles diferencias de luminosidad.",
    ],
    stylingRules: [
      "Equilibra una capa superior amplia con pantalones fluidos de tiro alto.",
      "Mezcla acabados mate (lana, punto) con superficies suaves (cuero, seda).",
      "Deja que el corte y el largo del bajo hagan todo el trabajo.",
    ],
    signatureMaterials: ["Cashmere", "Lana", "Seda", "Cuero", "Algodón popelín"],
    preferredHarmonies: ["monocromatico", "neutro-acento"],
    allowCreativeClash: false,
    palette: [
      { name: "Espresso", hex: "#38261E", role: "60% base" },
      { name: "Avena", hex: "#D6CEC2", role: "30% medio" },
      { name: "Negro suave", hex: "#1C1B1A", role: "10% acento" },
    ],
    preferredFamilies: ["negro", "crema", "beige", "marron", "gris", "blanco"],
    accentFamilies: ["marron", "negro", "marino"],
    seasonAffinity: ["otono", "invierno", "primavera", "todo"],
  },
  {
    id: "lemaire",
    name: "Lemaire",
    origin: "París",
    creativeFocus: "Tonos tierra profundos y acentos minerales",
    tagline: "Elegancia intelectual, cotidiana y ligeramente envuelta.",
    philosophy:
      "Construye armarios vividos en tonos cacao, oliva, tabaco y gris carbón, iluminados puntualmente por matices inesperados como celadón, petróleo o arena cálida.",
    colorRules: [
      "Armonía análoga entre tierras cálidas (tabaco, cacao, camel, oliva).",
      "Acento mineral sutil: verde celadón, azul petróleo o rosa empolvado.",
      "Coherencia cálida-orgánica antes que blancos ópticos.",
    ],
    stylingRules: [
      "Superpón capas ligeras: camisa de algodón seco bajo punto o gabardina.",
      "Combina texturas crudas (algodón grueso, lana) con cuero flexible.",
      "Busca un gesto relajado: cuellos ligeramente alzados y mangas dobladas.",
    ],
    signatureMaterials: ["Lana", "Algodón", "Cuero", "Lino", "Gabardina técnica"],
    preferredHarmonies: ["analogo", "monocromatico", "neutro-acento"],
    allowCreativeClash: false,
    palette: [
      { name: "Oliva profundo", hex: "#4D543B", role: "60% base" },
      { name: "Chocolate", hex: "#493026", role: "30% medio" },
      { name: "Celadón", hex: "#8FA89B", role: "10% acento" },
    ],
    preferredFamilies: ["marron", "verde", "beige", "crema", "gris", "negro"],
    accentFamilies: ["verde", "azul", "naranja", "amarillo"],
    seasonAffinity: ["otono", "invierno", "primavera", "todo"],
  },
  {
    id: "toteme",
    name: "Toteme",
    origin: "Estocolmo",
    creativeFocus: "Uniforme escandinavo contemporáneo",
    tagline: "Fórmulas limpias de tres colores pensadas para repetirse sin cansar.",
    philosophy:
      "Define un uniforme urbano con líneas nítidas: negro tinta, gris grafito, blanco hueso y camel. Cada look respeta una geometría clara entre parte superior e inferior.",
    colorRules: [
      "Contraste limpio entre crudo/blanco hueso y negro o carbón.",
      "Integra camel o gris topo como puente suave entre claros y oscuros.",
      "Regla 60-30-10 casi matemática en cada conjunto.",
    ],
    stylingRules: [
      "Repite el color del calzado en el cinturón, bolso o capa exterior.",
      "Combina denim recto o pantalón sastre con blazers de hombro definido.",
      "Accesorios mínimos pero esculturales.",
    ],
    signatureMaterials: ["Lana", "Denim", "Algodón popelín", "Seda", "Cuero"],
    preferredHarmonies: ["monocromatico", "neutro-acento"],
    allowCreativeClash: false,
    palette: [
      { name: "Negro tinta", hex: "#1B1B1D", role: "60% base" },
      { name: "Hueso", hex: "#F0EAE0", role: "30% medio" },
      { name: "Camel", hex: "#B58D63", role: "10% acento" },
    ],
    preferredFamilies: ["negro", "crema", "blanco", "gris", "beige", "marino"],
    accentFamilies: ["beige", "negro", "rojo", "marron"],
    seasonAffinity: ["otono", "invierno", "primavera", "verano", "todo"],
  },
  {
    id: "bottega",
    name: "Bottega Veneta",
    origin: "Milán",
    creativeFocus: "Artesanía en cuero y color sutil 2026",
    tagline: "Grises fríos y sastrería suave encendidos con borgoña o mantequilla.",
    philosophy:
      "Equilibra la quietud del gris piedra, el marino y el negro con acentos sensoriales de amarillo mantequilla, borgoña profundo o azul petróleo.",
    colorRules: [
      "Base fría y serena (gris, marino, piedra, negro).",
      "Inyecta un único golpe de luz cálida: mantequilla, borgoña o coñac.",
      "Evita mezclar más de un color vibrante a la vez.",
    ],
    stylingRules: [
      "Deja que el cuero liso o tejido sea el centro táctil del look.",
      "Combina punto mullido o cashmere con pantalones sastre amplios.",
      "Sustituye lo rígido por hombros ligeros con movimiento.",
    ],
    signatureMaterials: ["Cuero", "Lana merino", "Cashmere", "Ante", "Seda"],
    preferredHarmonies: ["neutro-acento", "complementario", "monocromatico"],
    allowCreativeClash: false,
    palette: [
      { name: "Gris piedra", hex: "#6F7275", role: "60% base" },
      { name: "Borgoña", hex: "#5E1E28", role: "30% medio" },
      { name: "Mantequilla", hex: "#EEDFA3", role: "10% acento" },
    ],
    preferredFamilies: ["gris", "marino", "negro", "crema", "marron"],
    accentFamilies: ["rojo", "amarillo", "verde", "azul"],
    seasonAffinity: ["otono", "invierno", "primavera", "todo"],
  },
  {
    id: "loewe",
    name: "Loewe",
    origin: "Madrid",
    creativeFocus: "Calidez artesanal y armonía análoga",
    tagline: "Ocre, coñac, terracota y oliva con sensibilidad artística.",
    philosophy:
      "Exalta la calidez orgánica de los materiales naturales. Trabaja con subtonos dorados y terrosos que dialogan entre sí sin fricción.",
    colorRules: [
      "Prioriza subtonos cálidos en toda la base del outfit.",
      "Combina coñac/camel con verde oliva, crudo y chocolate.",
      "Admite un acento artístico en azul cielo, mostaza o terracota.",
    ],
    stylingRules: [
      "Contrasta el cuero/ante cálido con algodón crujiente o lino.",
      "Las prendas artesanales en punto o ante funcionan como pieza focal.",
      "Evita el blanco óptico frío; prefiere crudo o arena.",
    ],
    signatureMaterials: ["Cuero", "Ante", "Lino", "Algodón", "Lana"],
    preferredHarmonies: ["analogo", "monocromatico", "complementario"],
    allowCreativeClash: false,
    palette: [
      { name: "Camel coñac", hex: "#A96E44", role: "60% base" },
      { name: "Arena", hex: "#E3D6C1", role: "30% medio" },
      { name: "Oliva", hex: "#55613D", role: "10% acento" },
    ],
    preferredFamilies: ["beige", "marron", "crema", "verde", "naranja", "amarillo"],
    accentFamilies: ["verde", "azul", "naranja", "rojo"],
    seasonAffinity: ["primavera", "verano", "otono", "todo"],
  },
  {
    id: "saint-laurent",
    name: "Saint Laurent",
    origin: "París",
    creativeFocus: "Noir de alto contraste y sastrería afilada",
    tagline: "Negro absoluto, blanco nítido y un único destello nocturno.",
    philosophy:
      "Reivindica los subtonos fríos y el poder del monocromo negro. Cuando aparece el color, lo hace con intención dramática: rojo cereza, azul cobalto o esmeralda.",
    colorRules: [
      "Domina el negro, grafito, blanco puro y marino profundo.",
      "Subtonos estrictamente fríos para un acabado pulido y gráfico.",
      "Un solo acento intenso (10%) sobre base totalmente oscura.",
    ],
    stylingRules: [
      "Combina seda fluida o satén con sastrería firme o cuero.",
      "Cuida la verticalidad: negro sobre negro alarga la silueta.",
      "Acompaña con herrajes plateados o minimalistas.",
    ],
    signatureMaterials: ["Cuero", "Seda", "Satén", "Lana", "Lana merino"],
    preferredHarmonies: ["monocromatico", "neutro-acento"],
    allowCreativeClash: false,
    palette: [
      { name: "Negro noir", hex: "#141416", role: "60% base" },
      { name: "Blanco nítido", hex: "#F7F7F5", role: "30% medio" },
      { name: "Rojo cereza", hex: "#8B1D2C", role: "10% acento" },
    ],
    preferredFamilies: ["negro", "blanco", "gris", "marino"],
    accentFamilies: ["rojo", "azul", "verde", "morado"],
    seasonAffinity: ["otono", "invierno", "primavera", "todo"],
  },
  {
    id: "prada-miumiu",
    name: "Prada / Miu Miu",
    origin: "Milán",
    creativeFocus: "Disonancia intelectual y pop retro",
    tagline: "Grises colegiales y marinos alterados por un acento inesperado.",
    philosophy:
      "Rompe con elegancia la regla tradicional de los subtonos: une neutros serios (gris lana, marino, marrón vintage) con destellos de rojo cereza, mostaza, celeste o rosa empolvado.",
    colorRules: [
      "Permite tensión controlada entre neutros fríos (gris/marino) y tonos cálidos (camel/mostaza).",
      "El acento 'inesperado' transforma un básico en look editorial.",
      "Equilibra la mezcla mantendo proporciones claras (60-30-10).",
    ],
    stylingRules: [
      "Juega con capas visibles: cuello de camisa bajo suéter de punto.",
      "Mezcla estética clásica/preppy con cuero o acabados técnicos.",
      "La personalidad está en el contraste consciente, no en la perfección rígida.",
    ],
    signatureMaterials: ["Lana", "Punto", "Algodón popelín", "Gabardina técnica", "Cuero"],
    preferredHarmonies: ["complementario", "neutro-acento", "analogo"],
    allowCreativeClash: true,
    palette: [
      { name: "Gris sastre", hex: "#5C6066", role: "60% base" },
      { name: "Azul marino", hex: "#1F2D45", role: "30% medio" },
      { name: "Mostaza retro", hex: "#C89B2B", role: "10% acento" },
    ],
    preferredFamilies: ["gris", "marino", "marron", "beige", "blanco", "crema"],
    accentFamilies: ["rojo", "amarillo", "azul", "rosa", "naranja"],
    seasonAffinity: ["primavera", "otono", "invierno", "todo"],
  },
];

export const DESIGNER_MAP: Record<DesignerHouseId, DesignerHouse> =
  DESIGNER_HOUSES.reduce(
    (acc, house) => {
      acc[house.id] = house;
      return acc;
    },
    {} as Record<DesignerHouseId, DesignerHouse>
  );
