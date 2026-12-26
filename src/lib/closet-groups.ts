import { ClosetGroup, Garment } from "@/types/closet";

export type AccessoryKind = "cap" | "bag" | "other";

export function getAccessoryKind(g: Garment): AccessoryKind {
  const group = getClosetGroup(g);
  if (group === "bolsas") return "bag";
  const text = `${g.type} ${g.name}`.toLowerCase();
  if (
    g.silhouette === "cap" ||
    text.includes("gorra") ||
    text.includes("paliacate") ||
    text.includes("bandana") ||
    text.includes("sombrero")
  ) {
    return "cap";
  }
  return "other";
}

export function getClosetGroup(g: Garment): ClosetGroup {
  if (g.closetGroup) return g.closetGroup;

  if (g.id.startsWith("pl-")) return "playeras";
  if (g.id.startsWith("cm-")) return "camisas";
  if (g.id.startsWith("sd-")) return "sueteres";
  if (g.id.startsWith("sb-")) return "sobrecamisas";
  if (g.id.startsWith("ch-")) return "chamarras";
  if (g.id.startsWith("sw-")) {
    return g.category === "abrigos" ? "sobrecamisas" : "sueteres";
  }
  if (g.id.startsWith("pt-")) return "pantalones";
  if (g.id.startsWith("pn-")) return "pants";
  if (g.id.startsWith("sh-") || g.id.startsWith("jt-")) return "shorts";
  if (g.id.startsWith("cz-")) return "calzado";
  if (g.id.startsWith("gr-")) return "gorras";
  if (g.id.startsWith("bl-")) return "bolsas";

  if (g.category === "accesorios") {
    const t = g.type.toLowerCase();
    if (g.silhouette === "bag" || t.includes("bols") || t.includes("mochila")) {
      return "bolsas";
    }
    return "gorras";
  }
  if (g.category === "abrigos") {
    return g.type.toLowerCase().includes("sobrecamisa") ? "sobrecamisas" : "chamarras";
  }
  if (g.category === "calzado") return "calzado";
  if (g.category === "tops") {
    const t = g.type.toLowerCase();
    if (t.includes("camisa")) return "camisas";
    return t.includes("suéter") || t.includes("sudadera") || t.includes("cárdigan")
      ? "sueteres"
      : "playeras";
  }
  if (g.category === "inferiores") {
    if (g.silhouette === "shorts" || g.type.toLowerCase().includes("short")) {
      return "shorts";
    }
    if (g.name.toLowerCase().includes("pants") || g.name.toLowerCase().includes("jogger")) {
      return "pants";
    }
    return "pantalones";
  }
  return "playeras";
}
