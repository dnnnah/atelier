import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  Lock,
  RefreshCw,
  Sparkles,
  Unlock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GarmentVisual } from "@/components/garment-visual";
import { OutfitBoard } from "@/components/outfit-lookbook-modal";
import { DESIGNER_HOUSES, DESIGNER_MAP } from "@/data/designers";
import { evaluatePairCompatibility } from "@/lib/color-engine";
import { LockedSlots } from "@/lib/outfit-generator";
import { cn } from "@/lib/utils";
import {
  CATEGORY_SHORT_LABELS,
  Category,
  DesignerHouseId,
  Garment,
  GeneratedOutfit,
  HARMONY_LABELS,
  HarmonyRule,
  SEASON_LABELS,
  Season,
} from "@/types/closet";

type SlotKey = keyof GeneratedOutfit["slots"];

const SLOT_ORDER: { key: SlotKey; label: string; category: Category }[] = [
  { key: "outer", label: "Sobrecamisa / Capa", category: "abrigos" },
  { key: "top", label: "Playera / Suéter", category: "tops" },
  { key: "bottom", label: "Inferior", category: "inferiores" },
  { key: "shoes", label: "Calzado", category: "calzado" },
];

interface DailyOutfitViewProps {
  wardrobe: Garment[];
  outfit: GeneratedOutfit | null;
  designerId: DesignerHouseId;
  rule: HarmonyRule;
  season: Season;
  locked: LockedSlots;
  onDesignerChange: (id: DesignerHouseId) => void;
  onRuleChange: (rule: HarmonyRule) => void;
  onSeasonChange: (season: Season) => void;
  onGenerate: () => void;
  onToggleLock: (slot: SlotKey, garment: Garment) => void;
  onSwapSlot: (slot: SlotKey, garment: Garment) => void;
  onSaveOutfit: () => void;
  onInspectGarment: (g: Garment) => void;
  onExpandLookbook: () => void;
  justSaved: boolean;
}

export function DailyOutfitView({
  wardrobe,
  outfit,
  designerId,
  rule,
  season,
  locked,
  onDesignerChange,
  onRuleChange,
  onSeasonChange,
  onGenerate,
  onToggleLock,
  onSwapSlot,
  onSaveOutfit,
  onInspectGarment,
  onExpandLookbook,
  justSaved,
}: DailyOutfitViewProps) {
  const [swapTarget, setSwapTarget] = useState<{
    key: SlotKey;
    category: Category;
    label: string;
    current: Garment;
  } | null>(null);

  const designer = DESIGNER_MAP[designerId];

  const swapOptions = useMemo(() => {
    if (!swapTarget || !outfit) return [];
    const anchor =
      outfit.slots.bottom ?? outfit.slots.outer ?? outfit.slots.top ?? swapTarget.current;
    return wardrobe
      .filter((g) => g.category === swapTarget.category && !g.inLaundry)
      .map((candidate) => ({
        garment: candidate,
        eval: evaluatePairCompatibility(anchor, candidate, designer),
      }))
      .sort((a, b) => b.eval.score - a.eval.score);
  }, [swapTarget, outfit, wardrobe, designer]);

  const activeSlots = outfit
    ? SLOT_ORDER.filter((s) => Boolean(outfit.slots[s.key]))
    : [];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Compact Header + Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2 w-2 rounded-full bg-[#204ce5]" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              {designer.origin}
            </span>
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
            Outfit del Día
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={onSaveOutfit}
            disabled={!outfit || justSaved}
          >
            {justSaved ? (
              <>
                <Check className="h-4 w-4 text-[#2f5233]" />
                Guardado
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" />
                Guardar
              </>
            )}
          </Button>
          <Button variant="accent" onClick={onGenerate}>
            <RefreshCw className="h-4 w-4" />
            Otro outfit
          </Button>
        </div>
      </div>

      {/* Simple 3-Control Bar */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Select
          value={designerId}
          onValueChange={(v) => onDesignerChange(v as DesignerHouseId)}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Estilo" />
          </SelectTrigger>
          <SelectContent>
            {DESIGNER_HOUSES.map((h) => (
              <SelectItem key={h.id} value={h.id}>
                {h.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={rule}
          onValueChange={(v) => onRuleChange(v as HarmonyRule)}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Regla de color" />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(HARMONY_LABELS) as HarmonyRule[]).map((key) => (
              <SelectItem key={key} value={key}>
                {HARMONY_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={season}
          onValueChange={(v) => onSeasonChange(v as Season)}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Temporada" />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(SEASON_LABELS) as Season[]).map((key) => (
              <SelectItem key={key} value={key}>
                {SEASON_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!outfit ? (
        <Card className="p-10 text-center">
          <p className="font-display text-xl font-semibold">
            No hay suficientes prendas activas
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[360px_1fr] items-start">
          {/* LEFT: Visual Flat-Lay Lookbook Board */}
          <OutfitBoard
            outfit={outfit}
            compact
            onExpand={onExpandLookbook}
            onInspectGarment={onInspectGarment}
          />

          {/* RIGHT: Score + Individual Swappable Pieces */}
          <div className="space-y-4">
            {/* Color Harmony Summary Card */}
            <Card className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">{outfit.score.harmonyLabel}</Badge>
                    <Badge variant="secondary">{designer.name}</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-foreground">
                    {outfit.score.stylistNote}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="inline-flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-[#204ce5] text-white shadow-sm">
                    <span className="font-display text-2xl font-bold leading-none">
                      {outfit.score.total}
                    </span>
                    <span className="text-[9px] font-medium uppercase opacity-85">
                      pts
                    </span>
                  </div>
                </div>
              </div>

              {/* 60-30-10 swatches */}
              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-3 text-xs">
                <span className="flex items-center gap-2">
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15"
                    style={{
                      backgroundColor: outfit.score.rule603010.dominant.colorHex,
                    }}
                  />
                  <span className="font-mono text-[11px] text-muted-foreground">60%</span>
                  <span className="font-medium">
                    {outfit.score.rule603010.dominant.colorName}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15"
                    style={{
                      backgroundColor: outfit.score.rule603010.secondary.colorHex,
                    }}
                  />
                  <span className="font-mono text-[11px] text-muted-foreground">30%</span>
                  <span className="font-medium">
                    {outfit.score.rule603010.secondary.colorName}
                  </span>
                </span>
                {outfit.score.rule603010.accent && (
                  <span className="flex items-center gap-2">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{
                        backgroundColor: outfit.score.rule603010.accent.colorHex,
                      }}
                    />
                    <span className="font-mono text-[11px] text-muted-foreground">10%</span>
                    <span className="font-medium">
                      {outfit.score.rule603010.accent.colorName}
                    </span>
                  </span>
                )}
              </div>
            </Card>

            {/* Garment Cards Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activeSlots.map((slot) => {
                const garment = outfit.slots[slot.key]!;
                const isLocked = Boolean(locked[slot.key]);
                return (
                  <Card
                    key={slot.key}
                    className={cn(
                      "flex flex-col overflow-hidden transition-all hover:border-foreground/30",
                      isLocked && "ring-2 ring-[#204ce5] border-[#204ce5]"
                    )}
                  >
                    <div className="p-3 pb-0">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                          {slot.label}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleLock(slot.key, garment)}
                            title={isLocked ? "Desbloquear prenda" : "Fijar prenda"}
                            className={cn(
                              "rounded-md p-1.5 transition-colors cursor-pointer",
                              isLocked
                                ? "bg-[#204ce5] text-white"
                                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                            )}
                          >
                            {isLocked ? (
                              <Lock className="h-3.5 w-3.5" />
                            ) : (
                              <Unlock className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSwapTarget({
                                key: slot.key,
                                category: slot.category,
                                label: slot.label,
                                current: garment,
                              })
                            }
                            title="Cambiar prenda"
                            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
                          >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <GarmentVisual
                        silhouette={garment.silhouette}
                        colorHex={garment.colorHex}
                        material={garment.material}
                        photoUrl={garment.photoUrl}
                        backPhotoUrl={garment.backPhotoUrl}
                        alt={garment.name}
                        size="lg"
                        className="h-44"
                        onZoom={() => onInspectGarment(garment)}
                      />
                    </div>

                    <CardContent className="p-3.5 pt-2.5">
                      <h3 className="text-sm font-semibold leading-snug text-foreground truncate">
                        {garment.name}
                      </h3>
                      <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="truncate">
                          {[garment.brand, garment.size ? `T.${garment.size}` : ""]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <span
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{ backgroundColor: garment.colorHex }}
                          />
                          {garment.colorName}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border/80 bg-white/70 px-3.5 py-2.5 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-[#204ce5] shrink-0" />
              <span>
                Tip: haz clic en cualquier prenda para verla en grande, o usa el
                candado para fijar una pieza y buscar nuevas combinaciones.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Swap Dialog */}
      <Dialog
        open={Boolean(swapTarget)}
        onOpenChange={(open) => !open && setSwapTarget(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-bold">
              Cambiar {swapTarget?.label.toLowerCase()}
            </DialogTitle>
            <DialogDescription>
              Ordenadas por compatibilidad de color (
              {swapTarget ? CATEGORY_SHORT_LABELS[swapTarget.category] : ""}).
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 max-h-[55vh] space-y-2 overflow-y-auto pr-1">
            {swapOptions.map(({ garment, eval: ev }) => {
              const isCurrent = garment.id === swapTarget?.current.id;
              return (
                <button
                  key={garment.id}
                  type="button"
                  onClick={() => {
                    if (swapTarget) {
                      onSwapSlot(swapTarget.key, garment);
                      setSwapTarget(null);
                    }
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition-colors cursor-pointer hover:bg-secondary/60",
                    isCurrent
                      ? "border-[#204ce5] bg-blue-50/40"
                      : "border-border bg-white"
                  )}
                >
                  <GarmentVisual
                    silhouette={garment.silhouette}
                    colorHex={garment.colorHex}
                    material={garment.material}
                    photoUrl={garment.photoUrl}
                    alt={garment.name}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {garment.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {garment.brand ?? garment.type} · {garment.colorName} ·{" "}
                      {ev.label}
                    </p>
                  </div>
                  <Badge variant={ev.score >= 88 ? "accent" : "secondary"}>
                    {ev.score}%
                  </Badge>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
