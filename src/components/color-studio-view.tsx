import { useMemo, useState } from "react";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GarmentVisual } from "@/components/garment-visual";
import { DESIGNER_MAP } from "@/data/designers";
import {
  evaluatePairCompatibility,
  HARMONY_KEY_LABELS,
  HarmonyKey,
} from "@/lib/color-engine";
import {
  CATEGORY_SHORT_LABELS,
  DesignerHouseId,
  Garment,
  TEMPERATURE_LABELS,
} from "@/types/closet";

interface ColorStudioViewProps {
  wardrobe: Garment[];
  anchorId: string;
  designerId: DesignerHouseId;
  onSelectAnchor: (id: string) => void;
  onBuildOutfitWithPair: (anchor: Garment, companion: Garment) => void;
  onInspectGarment: (g: Garment) => void;
}

const HARMONY_ORDER: HarmonyKey[] = [
  "monocromatico",
  "neutro-acento",
  "analogo",
  "complementario",
];

const HARMONY_DESCRIPTIONS: Record<HarmonyKey, string> = {
  monocromatico: "Misma gama de color o tonos muy cercanos para un look limpio y uniforme.",
  "neutro-acento": "Combina una base neutra (negro, blanco, gris, crema) con una pieza que destaca.",
  analogo: "Colores vecinos en el círculo cromático que fluyen con suavidad y sin choque.",
  complementario: "Contraste equilibrado entre tonos opuestos o cálido contra frío.",
};

export function ColorStudioView({
  wardrobe,
  anchorId,
  designerId,
  onSelectAnchor,
  onBuildOutfitWithPair,
  onInspectGarment,
}: ColorStudioViewProps) {
  const [activeHarmony, setActiveHarmony] = useState<"all" | HarmonyKey>("all");
  const designer = DESIGNER_MAP[designerId];
  const anchor = useMemo(
    () => wardrobe.find((g) => g.id === anchorId) ?? wardrobe[0] ?? null,
    [wardrobe, anchorId]
  );

  const groupedMatches = useMemo(() => {
    if (!anchor) return [];
    const groups = new Map<
      HarmonyKey,
      { garment: Garment; score: number; reason: string; undertone: string }[]
    >();

    for (const candidate of wardrobe) {
      if (candidate.id === anchor.id) continue;
      if (candidate.category === anchor.category) continue;
      const ev = evaluatePairCompatibility(anchor, candidate, designer);
      const list = groups.get(ev.harmony) ?? [];
      list.push({
        garment: candidate,
        score: ev.score,
        reason: ev.reason,
        undertone: ev.undertoneMatch,
      });
      groups.set(ev.harmony, list);
    }

    return HARMONY_ORDER.map((key) => ({
      key,
      label: HARMONY_KEY_LABELS[key],
      items: (groups.get(key) ?? []).sort((a, b) => b.score - a.score),
    })).filter((g) => g.items.length > 0);
  }, [anchor, wardrobe, designer]);

  if (!anchor) {
    return (
      <Card className="p-10 text-center">
        <p className="font-display text-2xl">Tu armario está vacío</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Añade prendas para explorar combinaciones cromáticas.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Combina desde una prenda · Paso 1: Elige base → Paso 2: Prueba pareja
          </p>
          <h2 className="font-display mt-1 text-3xl font-bold tracking-tight text-foreground">
            Combinar por Color
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Elige una prenda de tu armario y te mostramos con qué otras piezas
            armoniza mejor según el estilo <span className="font-medium text-foreground">{designer.name}</span>.
          </p>
        </div>

        <div className="w-full space-y-1 md:w-80">
          <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground px-0.5">
            Prenda base
          </span>
          <Select value={anchor.id} onValueChange={onSelectAnchor}>
            <SelectTrigger className="bg-white" aria-label="Elegir prenda base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {wardrobe.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.name} ({g.colorName})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Anchor Card */}
      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-[180px_1fr] md:items-center">
          <div className="rounded-xl bg-[#f7f6f2] p-2">
            <GarmentVisual
              silhouette={anchor.silhouette}
              colorHex={anchor.colorHex}
              material={anchor.material}
              photoUrl={anchor.photoUrl}
              backPhotoUrl={anchor.backPhotoUrl}
              alt={anchor.name}
              size="lg"
              className="h-40 border-0 bg-transparent"
              onZoom={() => onInspectGarment(anchor)}
            />
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">Prenda base</Badge>
              <Badge variant="outline">
                {CATEGORY_SHORT_LABELS[anchor.category]}
              </Badge>
              <Badge
                variant={
                  anchor.temperature === "calido"
                    ? "warm"
                    : anchor.temperature === "frio"
                      ? "cool"
                      : "muted"
                }
              >
                Subtono {TEMPERATURE_LABELS[anchor.temperature]}
              </Badge>
            </div>
            <div>
              <h3 className="font-display text-2xl font-medium text-foreground">
                {anchor.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {anchor.type} · {anchor.material} · Color{" "}
                <span className="font-medium text-foreground">
                  {anchor.colorName}
                </span>{" "}
                <span className="font-mono text-xs">{anchor.colorHex}</span>
              </p>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              Evaluando compatibilidad bajo el criterio de{" "}
              <span className="font-medium text-foreground">{designer.name}</span>.
            </p>
          </div>
        </div>
      </Card>

      {/* Grouped Pairings */}
      {groupedMatches.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="font-display text-2xl text-foreground">
            Faltan prendas de otras categorías
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Para combinar tu <span className="font-medium text-foreground">{anchor.name}</span>, añade pantalones, abrigos, calzado o accesorios en <span className="font-medium text-foreground">Mi Armario</span>.
          </p>
        </Card>
      ) : (
      <div className="space-y-6">
        {/* Harmony Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setActiveHarmony("all")}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              activeHarmony === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-white text-foreground hover:border-foreground/40"
            )}
          >
            Todas las armonías
          </button>
          {groupedMatches.map((group) => (
            <button
              key={group.key}
              type="button"
              onClick={() => setActiveHarmony(group.key)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                activeHarmony === group.key
                  ? "border-[#204ce5] bg-[#204ce5] text-white"
                  : "border-border bg-white text-foreground hover:border-foreground/40"
              )}
            >
              {group.label}{" "}
              <span className="ml-1 font-mono opacity-75">{group.items.length}</span>
            </button>
          ))}
        </div>

        <div className="space-y-12">
          {groupedMatches
            .filter((g) => activeHarmony === "all" || g.key === activeHarmony)
            .map((group) => {
              const visibleItems =
                activeHarmony === "all" ? group.items.slice(0, 6) : group.items;
              return (
                <section
                  key={group.key}
                  className="overflow-hidden rounded-2xl border-2 border-border bg-white shadow-xs"
                >
                  <div className="flex flex-col gap-2 border-b border-border bg-[#f7f6f2] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#204ce5]" />
                        <h3 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                          {group.label}
                        </h3>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {HARMONY_DESCRIPTIONS[group.key]}
                      </p>
                    </div>
                    <Badge variant="default" className="self-start sm:self-auto font-mono">
                      {group.items.length} opciones
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
                  {visibleItems.map(({ garment, score, reason }) => (
                    <Card
                      key={garment.id}
                      className="group flex flex-col justify-between overflow-hidden transition-all hover:border-foreground/35"
                    >
                      {/* Visual Duo Preview: Anchor + Candidate side-by-side */}
                      <div className="relative bg-[#f7f6f2] p-3 border-b border-border/60">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <Badge variant="outline" className="bg-white/90 text-[10px]">
                            {CATEGORY_SHORT_LABELS[garment.category]}
                          </Badge>
                          <Badge variant={score >= 90 ? "accent" : "secondary"}>
                            {score}% afinidad
                          </Badge>
                        </div>

                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                          <div className="rounded-lg bg-white p-1.5 border border-border/50">
                            <GarmentVisual
                              silhouette={anchor.silhouette}
                              colorHex={anchor.colorHex}
                              material={anchor.material}
                              photoUrl={anchor.photoUrl}
                              alt={anchor.name}
                              size="md"
                              className="h-28 border-0 bg-transparent"
                            />
                          </div>
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-white text-muted-foreground shadow-2xs">
                            <Plus className="h-3 w-3" />
                          </span>
                          <div className="rounded-lg bg-white p-1.5 border border-border/50">
                            <GarmentVisual
                              silhouette={garment.silhouette}
                              colorHex={garment.colorHex}
                              material={garment.material}
                              photoUrl={garment.photoUrl}
                              alt={garment.name}
                              size="md"
                              className="h-28 border-0 bg-transparent"
                              onZoom={() => onInspectGarment(garment)}
                            />
                          </div>
                        </div>
                      </div>

                      <CardContent className="flex flex-1 flex-col justify-between p-4 space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onInspectGarment(garment)}
                              className="truncate text-left text-sm font-semibold text-foreground hover:text-[#204ce5] cursor-pointer"
                            >
                              {garment.name}
                            </button>
                            <div className="flex items-center gap-1 shrink-0" title={`${anchor.colorName} + ${garment.colorName}`}>
                              <span
                                className="h-3 w-3 rounded-full border border-black/15"
                                style={{ backgroundColor: anchor.colorHex }}
                              />
                              <span
                                className="h-3 w-3 rounded-full border border-black/15 -ml-1.5"
                                style={{ backgroundColor: garment.colorHex }}
                              />
                            </div>
                          </div>

                          <p className="text-xs text-muted-foreground">
                            {garment.material} · {garment.colorName}
                          </p>

                          <p className="text-xs leading-relaxed text-muted-foreground line-clamp-2 pt-0.5">
                            {reason}
                          </p>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full group-hover:border-[#204ce5] group-hover:text-[#204ce5]"
                          onClick={() => onBuildOutfitWithPair(anchor, garment)}
                        >
                          Probar en Outfit del Día
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );
}
