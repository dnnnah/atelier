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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GarmentVisual } from "@/components/garment-visual";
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
  OCCASION_LABELS,
  Occasion,
  SEASON_LABELS,
  Season,
  TEMPERATURE_LABELS,
} from "@/types/closet";

type SlotKey = keyof GeneratedOutfit["slots"];

const SLOT_ORDER: { key: SlotKey; label: string; category: Category; role: string }[] = [
  { key: "outer", label: "Capa exterior", category: "abrigos", role: "60% / 30%" },
  { key: "dress", label: "Vestido / Mono", category: "vestidos", role: "60% base" },
  { key: "top", label: "Prenda superior", category: "tops", role: "30% medio" },
  { key: "bottom", label: "Prenda inferior", category: "inferiores", role: "60% base" },
  { key: "shoes", label: "Calzado", category: "calzado", role: "10% acento" },
  { key: "accessory", label: "Bolso / Accesorio", category: "accesorios", role: "10% acento" },
];

interface DailyOutfitViewProps {
  wardrobe: Garment[];
  outfit: GeneratedOutfit | null;
  designerId: DesignerHouseId;
  rule: HarmonyRule;
  season: Season;
  occasion: Occasion;
  locked: LockedSlots;
  onDesignerChange: (id: DesignerHouseId) => void;
  onRuleChange: (rule: HarmonyRule) => void;
  onSeasonChange: (season: Season) => void;
  onOccasionChange: (occasion: Occasion) => void;
  onGenerate: () => void;
  onToggleLock: (slot: SlotKey, garment: Garment) => void;
  onSwapSlot: (slot: SlotKey, garment: Garment) => void;
  onSaveOutfit: () => void;
  justSaved: boolean;
}

export function DailyOutfitView({
  wardrobe,
  outfit,
  designerId,
  rule,
  season,
  occasion,
  locked,
  onDesignerChange,
  onRuleChange,
  onSeasonChange,
  onOccasionChange,
  onGenerate,
  onToggleLock,
  onSwapSlot,
  onSaveOutfit,
  justSaved,
}: DailyOutfitViewProps) {
  const [swapTarget, setSwapTarget] = useState<{
    key: SlotKey;
    category: Category;
    label: string;
    current: Garment;
  } | null>(null);

  const designer = DESIGNER_MAP[designerId];

  const formattedDate = useMemo(() => {
    const str = new Intl.DateTimeFormat("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date());
    return str.charAt(0).toUpperCase() + str.slice(1);
  }, []);

  const swapOptions = useMemo(() => {
    if (!swapTarget || !outfit) return [];
    const anchor =
      outfit.slots.bottom ?? outfit.slots.outer ?? outfit.slots.dress ?? outfit.slots.top ?? swapTarget.current;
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
    <div className="space-y-6 animate-fade-in">
      {/* Editorial Header + Date */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {formattedDate}
          </p>
          <h2 className="font-display mt-1 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Tu outfit del día
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Combinaciones calculadas por color, subtono y textura a partir de tu
            armario y la guía de las casas de moda actuales.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={onSaveOutfit}
            disabled={!outfit || justSaved}
          >
            {justSaved ? (
              <>
                <Check className="h-4 w-4" />
                Guardado
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" />
                Guardar look
              </>
            )}
          </Button>
          <Button onClick={onGenerate}>
            <RefreshCw className="h-4 w-4" />
            Nuevo look
          </Button>
        </div>
      </div>

      {/* Controls Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label>Referencia de diseñador</Label>
            <Select
              value={designerId}
              onValueChange={(v) => onDesignerChange(v as DesignerHouseId)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DESIGNER_HOUSES.map((h) => (
                  <SelectItem key={h.id} value={h.id}>
                    {h.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Regla de color</Label>
            <Select
              value={rule}
              onValueChange={(v) => onRuleChange(v as HarmonyRule)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(HARMONY_LABELS) as HarmonyRule[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {HARMONY_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Temporada</Label>
            <Select
              value={season}
              onValueChange={(v) => onSeasonChange(v as Season)}
            >
              <SelectTrigger>
                <SelectValue />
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

          <div className="space-y-1.5">
            <Label>Ocasión</Label>
            <Select
              value={occasion}
              onValueChange={(v) => onOccasionChange(v as Occasion)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(OCCASION_LABELS) as Occasion[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {OCCASION_LABELS[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Main Outfit Canvas */}
      {!outfit ? (
        <Card className="p-10 text-center">
          <p className="font-display text-2xl text-foreground">
            Necesitas al menos 2 prendas disponibles
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Ve a la pestaña «Mi Armario» para añadir prendas o revisar las que
            están en lavandería.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {activeSlots.length === 1 && (
            <div className="rounded-lg border border-border bg-secondary/50 px-4 py-3 text-xs text-muted-foreground">
              Por ahora solo tienes prendas en una categoría (<span className="font-medium text-foreground">Tops y Camisas</span>). Añade pantalones, calzado o abrigos en <span className="font-medium text-foreground">Mi Armario</span> para generar conjuntos completos con proporción 60-30-10.
            </div>
          )}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
          {/* Garments Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {activeSlots.map((slot) => {
              const garment = outfit.slots[slot.key]!;
              const isLocked = Boolean(locked[slot.key]);
              return (
                <Card
                  key={slot.key}
                  className={cn(
                    "group flex flex-col overflow-hidden transition-all hover:border-foreground/30",
                    isLocked && "ring-1 ring-primary border-primary"
                  )}
                >
                  <div className="p-3 pb-0">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                        {slot.label}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleLock(slot.key, garment)}
                          title={
                            isLocked
                              ? "Desbloquear prenda"
                              : "Fijar esta prenda al regenerar"
                          }
                          className={cn(
                            "rounded-md p-1.5 transition-colors cursor-pointer",
                            isLocked
                              ? "bg-primary text-primary-foreground"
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
                          title="Cambiar por otra prenda compatible"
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
                    />
                  </div>

                  <CardContent className="flex flex-1 flex-col justify-between p-4 pt-3">
                    <div>
                      <h3 className="text-sm font-medium leading-snug text-foreground">
                        {garment.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {garment.brand && garment.brand !== "Pendiente de foto"
                          ? `${garment.brand} · `
                          : ""}
                        {garment.fit ? `${garment.fit} · ` : ""}
                        {garment.size ? `Talla ${garment.size} · ` : ""}
                        {garment.material}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: garment.colorHex }}
                        />
                        <span className="truncate text-xs text-foreground">
                          {garment.colorName}
                        </span>
                      </div>
                      <Badge
                        variant={
                          garment.temperature === "calido"
                            ? "warm"
                            : garment.temperature === "frio"
                              ? "cool"
                              : "muted"
                        }
                        className="shrink-0"
                      >
                        {TEMPERATURE_LABELS[garment.temperature]}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Right Analysis Sidebar */}
          <div className="space-y-4">
            <Card className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                    Armonía cromática
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-foreground">
                    {outfit.score.harmonyLabel}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-display text-4xl font-medium leading-none text-foreground">
                    {outfit.score.total}
                  </span>
                  <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                    / 100
                  </span>
                </div>
              </div>

              {/* 60-30-10 proportional color bar */}
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Proporción 60 · 30 · 10</span>
                  <span className="font-mono">
                    {outfit.score.rule603010.accent ? "60 / 30 / 10" : "60 / 40"}
                  </span>
                </div>
                <div className="flex h-8 w-full overflow-hidden rounded-md border border-black/10">
                  <div
                    className="transition-all duration-300"
                    style={{
                      width: outfit.score.rule603010.accent ? "60%" : "60%",
                      backgroundColor: outfit.score.rule603010.dominant.colorHex,
                    }}
                    title={`60% ${outfit.score.rule603010.dominant.colorName}`}
                  />
                  <div
                    className="transition-all duration-300"
                    style={{
                      width: outfit.score.rule603010.accent ? "30%" : "40%",
                      backgroundColor: outfit.score.rule603010.secondary.colorHex,
                    }}
                    title={`30% ${outfit.score.rule603010.secondary.colorName}`}
                  />
                  {outfit.score.rule603010.accent && (
                    <div
                      className="transition-all duration-300"
                      style={{
                        width: "10%",
                        backgroundColor: outfit.score.rule603010.accent.colorHex,
                      }}
                      title={`10% ${outfit.score.rule603010.accent.colorName}`}
                    />
                  )}
                </div>
                <div className="space-y-1 pt-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{
                          backgroundColor: outfit.score.rule603010.dominant.colorHex,
                        }}
                      />
                      Base (60%)
                    </span>
                    <span className="text-foreground">
                      {outfit.score.rule603010.dominant.colorName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{
                          backgroundColor: outfit.score.rule603010.secondary.colorHex,
                        }}
                      />
                      Medio (30%)
                    </span>
                    <span className="text-foreground">
                      {outfit.score.rule603010.secondary.colorName}
                    </span>
                  </div>
                  {outfit.score.rule603010.accent && (
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/15"
                          style={{
                            backgroundColor: outfit.score.rule603010.accent.colorHex,
                          }}
                        />
                        Acento (10%)
                      </span>
                      <span className="text-foreground">
                        {outfit.score.rule603010.accent.colorName}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 rounded-md bg-secondary/70 p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5" />
                  Nota del estilista
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                  {outfit.score.stylistNote}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-3 text-center">
                <div>
                  <p className="font-mono text-sm font-medium text-foreground">
                    {outfit.score.textureCount}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Texturas</p>
                </div>
                <div>
                  <p className="font-mono text-sm font-medium text-foreground">
                    {outfit.score.designerMatch}%
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Afinidad {designer.name.split(" ")[0]}
                  </p>
                </div>
              </div>
            </Card>

            {/* Active designer palette mini-card */}
            <Card className="p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                Paleta de referencia · {designer.name}
              </p>
              <div className="mt-3 flex gap-2">
                {designer.palette.map((swatch) => (
                  <div key={swatch.name} className="flex-1 space-y-1">
                    <div
                      className="h-7 rounded-md border border-black/10"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <p className="truncate text-[10px] font-medium text-foreground">
                      {swatch.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {swatch.role}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {designer.tagline}
              </p>
            </Card>
          </div>
        </div>
        </div>
      )}

      {/* Swap Garment Dialog */}
      <Dialog
        open={Boolean(swapTarget)}
        onOpenChange={(open) => !open && setSwapTarget(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Cambiar {swapTarget?.label.toLowerCase()}</DialogTitle>
            <DialogDescription>
              Ordenadas por compatibilidad cromática con el resto del outfit (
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
                      ? "border-primary bg-secondary/40"
                      : "border-border bg-card"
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
                    <p className="truncate text-sm font-medium text-foreground">
                      {garment.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {garment.colorName} · {garment.material} · {ev.label}
                    </p>
                  </div>
                  <Badge variant={ev.score >= 88 ? "default" : "secondary"}>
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
