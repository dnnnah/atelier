import { DesignerHouse, DesignerHouseId } from "@/types/closet";

export const DESIGNER_HOUSES: DesignerHouse[] = [
  {
    id: "libre",
    name: "Street Balance",
    origin: "Regla 60 · 30 · 10",
    creativeFocus: "Balance cromático universal para calle",
    tagline: "Tu armario real combinado con proporción limpia, color y contraste.",
    philosophy:
      "Toma la base de tu pantalón o sobrecamisa (60%), equilíbrala con tu playera o sudadera (30%) y remata el look con tus tenis o un toque de color (10%).",
    colorRules: [
      "60% prenda base (pantalón baggy, jogger, short o sobrecamisa).",
      "30% parte superior que da luz o contraste.",
      "10% calzado protagonista (Samba, Campus, Mocha o Dunk Red).",
    ],
    stylingRules: [
      "Combina volúmenes: playera slim/cropped con baggy jeans; suéter amplio con corte recto.",
      "Juega con texturas: denim lavado + algodón waffle/punto + ante o piel.",
      "Si una prenda tiene gráfico fuerte, deja el resto más limpio.",
    ],
    signatureMaterials: ["Denim", "Algodón", "Punto", "Cuero", "Ante"],
    preferredHarmonies: ["monocromatico", "analogo", "neutro-acento", "complementario"],
    allowCreativeClash: false,
    palette: [
      { name: "Carbón", hex: "#2D3035", role: "60% base" },
      { name: "Hueso", hex: "#F1ECE1", role: "30% medio" },
      { name: "Oliva", hex: "#5C6348", role: "10% acento" },
    ],
    preferredFamilies: ["negro", "crema", "gris", "marino", "marron", "beige"],
    accentFamilies: ["rojo", "verde", "azul"],
    seasonAffinity: ["primavera", "verano", "otono", "invierno", "todo"],
  },
  {
    id: "stussy-carhartt",
    name: "Stüssy / Carhartt WIP",
    origin: "California · Workwear",
    creativeFocus: "Tonos tierra, oliva y café mocha",
    tagline: "Hecho a medida para tus cargos café, waffle oliva y Travis Mocha.",
    philosophy:
      "Una de las referencias más fuertes del streetwear actual. Mezcla tonos orgánicos —café espresso, camuflaje, oliva, crudo y negro— priorizando texturas robustas como denim pesado, lona, punto y ante.",
    colorRules: [
      "Base en tierra: café deslavado, espresso, oliva o negro.",
      "Ilumina con crema, blanco hueso o topo claro.",
      "Remata con ante mocha o detalles en goma/negro.",
    ],
    stylingRules: [
      "Combina tus cargo wide-leg o balloon café con la sobrecamisa de cuadros.",
      "Deja que el waffle oliva o el polo verde piedra aporten textura.",
      "Las Jordan Travis Scott Mocha y Adidas Campus son el cierre perfecto.",
    ],
    signatureMaterials: ["Denim", "Algodón", "Punto", "Ante", "Lana"],
    preferredHarmonies: ["analogo", "monocromatico", "neutro-acento"],
    allowCreativeClash: false,
    palette: [
      { name: "Espresso", hex: "#5E4E42", role: "60% base" },
      { name: "Oliva", hex: "#65614C", role: "30% medio" },
      { name: "Crema", hex: "#EFEAE0", role: "10% acento" },
    ],
    preferredFamilies: ["marron", "verde", "beige", "crema", "negro"],
    accentFamilies: ["marron", "verde", "naranja", "crema"],
    seasonAffinity: ["otono", "invierno", "primavera", "todo"],
  },
  {
    id: "aime-leon-dore",
    name: "Aimé Leon Dore",
    origin: "Queens · Preppy Street",
    creativeFocus: "Marino, crema, gris y acento vintage",
    tagline: "Streetwear elevado con aire colegial y nostálgico.",
    philosophy:
      "Mezcla la comodidad deportiva (sudaderas half-zip, shorts de felpa y tenis retro) con paletas clásicas: azul marino profundo, crudo cálido, gris jaspeado y un acento rojo o verde botella.",
    colorRules: [
      "Domina el azul marino, blanco crudo y gris jaspeado.",
      "Introduce un solo toque cálido: coral Club Member o rojo.",
      "Prefiere crudo/hueso antes que blancos fríos puros.",
    ],
    stylingRules: [
      "Tu sudadera half-zip marino + jogger crema + Puma Easy Rider es puro ALD.",
      "Úsalos también con jeans rectos azul marino y Samba OG.",
      "Funciona igual en clima fresco que con shorts de lino.",
    ],
    signatureMaterials: ["Algodón", "Lino", "Denim", "Cuero", "Punto"],
    preferredHarmonies: ["neutro-acento", "monocromatico", "analogo"],
    allowCreativeClash: false,
    palette: [
      { name: "Marino", hex: "#1D2433", role: "60% base" },
      { name: "Crema", hex: "#EFEAE0", role: "30% medio" },
      { name: "Coral / Rojo", hex: "#C75A5A", role: "10% acento" },
    ],
    preferredFamilies: ["marino", "crema", "beige", "gris", "blanco"],
    accentFamilies: ["rojo", "verde", "beige"],
    seasonAffinity: ["primavera", "verano", "otono", "todo"],
  },
  {
    id: "essentials-kith",
    name: "Kith / Essentials",
    origin: "NYC · LA",
    creativeFocus: "Tonal monocromático relajado",
    tagline: "Looks suaves en capas de avena, gris piedra, topo y hueso.",
    philosophy:
      "Cero ruido y máxima armonía tonal. Consiste en vestir con matices cercanos (por ejemplo, sudadera café claro con pants crema y Campus café/blanco) logrando un aspecto limpio y cuidado sin esfuerzo.",
    colorRules: [
      "Elige una sola familia (crema/topo, grises o negros) y varía la claridad.",
      "Contrasta superficies lisas con fleece, felpa o punto acanalado.",
      "Evita colores estridentes en este modo.",
    ],
    stylingRules: [
      "Combina tus joggers crudo o gris técnico con sudadera fleece topo o STWD hueso.",
      "Las prendas básicas sin gráfico brillan más en conjuntos tonales.",
      "Cierra con Samba OG, Easy Rider o Campus 00s.",
    ],
    signatureMaterials: ["Algodón", "Punto", "Gabardina técnica", "Cuero", "Ante"],
    preferredHarmonies: ["monocromatico", "neutro-acento"],
    allowCreativeClash: false,
    palette: [
      { name: "Topo claro", hex: "#A89077", role: "60% base" },
      { name: "Avena", hex: "#EAE4D7", role: "30% medio" },
      { name: "Negro suave", hex: "#222121", role: "10% acento" },
    ],
    preferredFamilies: ["beige", "crema", "gris", "negro", "blanco", "marron"],
    accentFamilies: ["marron", "beige", "negro"],
    seasonAffinity: ["primavera", "otono", "invierno", "todo"],
  },
  {
    id: "supreme-palace",
    name: "Supreme / Palace",
    origin: "NYC · Londres",
    creativeFocus: "Base oscura + gráfico + pop rojo",
    tagline: "Streetwear gráfico con el 10% exacto de energía roja.",
    philosophy:
      "Ideal para dar protagonismo a tus Nike Dunk Low University Red, tu playera Greatness y tu sudadera coral. La clave profesional es mantener el resto del outfit en negro, gris o denim limpio para que el rojo impacte.",
    colorRules: [
      "80–90% base neutra fría o oscura (negro, gris lavado, blanco o denim).",
      "10–20% golpe rojo (Dunk Low, Greatness o Club Member).",
      "No mezcles dos gráficos muy cargados al mismo tiempo.",
    ],
    stylingRules: [
      "Si llevas los Dunk Low rojos, mantén pantalón y top en negro, gris o blanco.",
      "La playera Greatness luce brutal con jeans baggy gris lavado y Samba o Dunk.",
      "Jorts negros o azul medio + playera blanca gráfica = combo clásico de skate.",
    ],
    signatureMaterials: ["Algodón", "Denim", "Cuero"],
    preferredHarmonies: ["neutro-acento", "complementario"],
    allowCreativeClash: true,
    palette: [
      { name: "Negro tinta", hex: "#1E1F21", role: "60% base" },
      { name: "Gris lavado", hex: "#8D8F91", role: "30% medio" },
      { name: "Rojo Dunk", hex: "#C7352F", role: "10% acento" },
    ],
    preferredFamilies: ["negro", "gris", "blanco", "azul", "marino"],
    accentFamilies: ["rojo", "azul", "crema"],
    seasonAffinity: ["primavera", "verano", "otono", "invierno", "todo"],
  },
  {
    id: "dark-street",
    name: "Dark Street / Rick",
    origin: "París · Urbano oscuro",
    creativeFocus: "Baggy, carbón, negro y Timberland",
    tagline: "Siluetas amplias, denim deslavado y actitud monocromática.",
    philosophy:
      "Usa tus prendas más fuertes de volumen: jeans baggy negros/grises, jorts carbón, suéter acanalado negro, cuello tortuga, sobrecamisa negra y tus botas Timberland de piel.",
    colorRules: [
      "Paleta estricta de negro, carbón, gris lavado y blanco roto.",
      "La riqueza viene del contraste entre denim lavado, piel lisa y punto.",
      "Cero necesidad de colores vivos.",
    ],
    stylingRules: [
      "Combina el baggy negro deslavado con cropped negra o suéter acanalado y Timberland.",
      "La sobrecamisa negra abierta sobre playera blanca slim alarga la silueta.",
      "Tus jorts negros con playera gris grafito crean un look urbano de impacto.",
    ],
    signatureMaterials: ["Denim", "Cuero", "Punto", "Algodón"],
    preferredHarmonies: ["monocromatico"],
    allowCreativeClash: false,
    palette: [
      { name: "Negro", hex: "#1C1D1F", role: "60% base" },
      { name: "Carbón lavado", hex: "#45474A", role: "30% medio" },
      { name: "Gris ácido", hex: "#8D8F91", role: "10% acento" },
    ],
    preferredFamilies: ["negro", "gris", "blanco"],
    accentFamilies: ["negro", "gris", "blanco"],
    seasonAffinity: ["otono", "invierno", "primavera", "todo"],
  },
  {
    id: "jjjjound",
    name: "JJJJound / Minimal",
    origin: "Montreal · Escandinavia",
    creativeFocus: "Básicos impecables sin ruido",
    tagline: "Tu armario más limpio: marino, gris piedra, blanco y Samba OG.",
    philosophy:
      "El streetwear minimalista: pocas piezas, colores sobrios y cortes nítidos. Combina tu pantalón sastre negro o denim recto con playeras lisas (Zara slim, Bershka cropped) y tus Samba o Easy Rider.",
    colorRules: [
      "Limita el outfit a 2 colores neutros con contraste claro.",
      "Subtonos fríos y neutros equilibrados (marino, blanco, gris, negro).",
      "Evita exceso de capas o accesorios llamativos.",
    ],
    stylingRules: [
      "Playera slim blanca + pantalón negro con pinzas + Samba OG = uniforme 10/10.",
      "Suéter cuello tortuga marino + jeans gris lavado + Easy Rider.",
      "Funciona para diario, salidas casuales y oficina relajada.",
    ],
    signatureMaterials: ["Algodón", "Denim", "Cuero", "Lino", "Punto"],
    preferredHarmonies: ["monocromatico", "neutro-acento"],
    allowCreativeClash: false,
    palette: [
      { name: "Azul marino", hex: "#2C4663", role: "60% base" },
      { name: "Blanco limpio", hex: "#F5F6F7", role: "30% medio" },
      { name: "Gris claro", hex: "#B6B8B7", role: "10% acento" },
    ],
    preferredFamilies: ["marino", "blanco", "gris", "negro", "crema"],
    accentFamilies: ["verde", "marron", "gris"],
    seasonAffinity: ["primavera", "verano", "otono", "invierno", "todo"],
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
