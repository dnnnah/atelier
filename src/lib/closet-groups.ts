import { ClosetGroup, Garment } from "@/types/closet";

export function getClosetGroup(g: Garment): ClosetGroup {
  if (g.closetGroup) return g.closetGroup;

  if (g.id.startsWith("pl-")) return "playeras";
  if (g.id.startsWith("sw-")) {
    return g.category === "abrigos" ? "sobrecamisas" : "sueteres";
  }
  if (g.id.startsWith("pt-")) return "pantalones";
  if (g.id.startsWith("pn-")) return "pants";
  if (g.id.startsWith("sh-") || g.id.startsWith("jt-")) return "shorts";
  if (g.id.startsWith("cz-")) return "calzado";

  if (g.category === "abrigos") return "sobrecamisas";
  if (g.category === "calzado") return "calzado";
  if (g.category === "tops") {
    return g.type.toLowerCase().includes("suéter") ||
      g.type.toLowerCase().includes("sudadera") ||
      g.type.toLowerCase().includes("cárdigan")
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
