import { useMemo } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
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

export function ColorStudioView({
  wardrobe,
  anchorId,
  designerId,
  onSelectAnchor,
  onBuildOutfitWithPair,
  onInspectGarment,
}: ColorStudioViewProps) {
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
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Motor cromático · Solo combinaciones por color y textura
          </p>
          <h2 className="font-display mt-1 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Estudio de Color
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Elige cualquier prenda de tu armario como pieza ancla y descubre qué
            otras prendas armonizan mejor según las reglas profesionales de
            color.
          </p>
        </div>

        <div className="w-full md:w-80">
          <Select value={anchor.id} onValueChange={onSelectAnchor}>
            <SelectTrigger>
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
          <GarmentVisual
            silhouette={anchor.silhouette}
            colorHex={anchor.colorHex}
            material={anchor.material}
            photoUrl={anchor.photoUrl}
            backPhotoUrl={anchor.backPhotoUrl}
            alt={anchor.name}
            size="lg"
            className="h-44"
            onZoom={() => onInspectGarment(anchor)}
          />
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">Pieza ancla</Badge>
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
      <div className="space-y-8">
        {groupedMatches.map((group) => (
          <section key={group.key} className="space-y-3">
            <div className="flex items-baseline justify-between border-b border-border pb-2">
              <h3 className="font-display text-2xl font-medium text-foreground">
                {group.label}
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {group.items.length} combinaciones
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {group.items.slice(0, 6).map(({ garment, score, reason }) => (
                <Card
                  key={garment.id}
                  className="flex flex-col justify-between transition-colors hover:border-foreground/30"
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <GarmentVisual
                        silhouette={garment.silhouette}
                        colorHex={garment.colorHex}
                        material={garment.material}
                        photoUrl={garment.photoUrl}
                        alt={garment.name}
                        size="sm"
                        onZoom={() => onInspectGarment(garment)}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-medium text-foreground">
                            {garment.name}
                          </p>
                          <Badge variant={score >= 88 ? "default" : "secondary"}>
                            {score}%
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {garment.material} · {garment.colorName}
                        </p>
                      </div>
                    </div>

                    {/* Side-by-side color pairing bar */}
                    <div className="flex h-5 w-full overflow-hidden rounded border border-black/10">
                      <div
                        className="w-2/3"
                        style={{ backgroundColor: anchor.colorHex }}
                      />
                      <div
                        className="w-1/3"
                        style={{ backgroundColor: garment.colorHex }}
                      />
                    </div>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {reason}
                    </p>

                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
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
        ))}
      </div>
      )}
    </div>
  );
}
