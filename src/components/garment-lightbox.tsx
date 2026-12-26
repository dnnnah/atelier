import { useEffect, useState } from "react";
import { RotateCw, Wand2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GarmentVisual } from "@/components/garment-visual";
import { getClosetGroup } from "@/lib/closet-groups";
import {
  CLOSET_GROUP_LABELS,
  Garment,
  SEASON_LABELS,
  TEMPERATURE_LABELS,
} from "@/types/closet";

interface GarmentLightboxProps {
  garment: Garment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCombineFrom?: (id: string) => void;
}

export function GarmentLightbox({
  garment,
  open,
  onOpenChange,
  onCombineFrom,
}: GarmentLightboxProps) {
  const [showBack, setShowBack] = useState(false);

  useEffect(() => {
    setShowBack(false);
  }, [garment?.id, open]);

  if (!garment) return null;

  const groupLabel = CLOSET_GROUP_LABELS[getClosetGroup(garment)];
  const activeUrl =
    showBack && garment.backPhotoUrl ? garment.backPhotoUrl : garment.photoUrl;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden gap-0">
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr]">
          {/* Large Studio Photo Stage */}
          <div className="relative flex min-h-[340px] md:min-h-[460px] items-center justify-center bg-white p-6 border-b md:border-b-0 md:border-r border-border">
            {activeUrl ? (
              <img
                src={activeUrl}
                alt={showBack ? `${garment.name} (espalda)` : garment.name}
                className="max-h-[420px] w-full object-contain"
              />
            ) : (
              <GarmentVisual
                silhouette={garment.silhouette}
                colorHex={garment.colorHex}
                material={garment.material}
                alt={garment.name}
                size="lg"
                className="h-72 w-72 border-0 bg-transparent"
              />
            )}

            {garment.backPhotoUrl && (
              <button
                type="button"
                onClick={() => setShowBack((prev) => !prev)}
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                {showBack ? "Ver frente" : "Ver espalda"}
              </button>
            )}
          </div>

          {/* Info Panel */}
          <div className="flex flex-col justify-between p-6">
            <div className="space-y-4">
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <Badge variant="accent">{groupLabel}</Badge>
                  {garment.size && (
                    <Badge variant="outline">Talla {garment.size}</Badge>
                  )}
                </div>
                <DialogTitle className="text-2xl font-semibold tracking-tight pr-6">
                  {garment.name}
                </DialogTitle>
                <DialogDescription>
                  {[garment.brand, garment.fit, garment.material]
                    .filter(Boolean)
                    .join(" · ")}
                </DialogDescription>
              </DialogHeader>

              {/* Color Swatch Block */}
              <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/40 p-3">
                <div
                  className="h-10 w-10 shrink-0 rounded-md border border-black/15"
                  style={{ backgroundColor: garment.colorHex }}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {garment.colorName}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {garment.colorHex.toUpperCase()} · Subtono{" "}
                    {TEMPERATURE_LABELS[garment.temperature].toLowerCase()}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Temporada
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {garment.seasons.map((s) => (
                    <Badge key={s} variant="secondary">
                      {SEASON_LABELS[s]}
                    </Badge>
                  ))}
                </div>
              </div>

              {garment.notes && (
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Nota de estilo
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {garment.notes}
                  </p>
                </div>
              )}
            </div>

            {onCombineFrom && (
              <Button
                className="mt-6 w-full"
                onClick={() => {
                  onOpenChange(false);
                  onCombineFrom(garment.id);
                }}
              >
                <Wand2 className="h-4 w-4" />
                Combinar por color
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
