import { Maximize2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GarmentVisual } from "@/components/garment-visual";
import { DESIGNER_MAP } from "@/data/designers";
import { getClosetGroup } from "@/lib/closet-groups";
import { getThumbUrl } from "@/lib/utils";
import { Garment, GeneratedOutfit } from "@/types/closet";

interface OutfitBoardProps {
  outfit: GeneratedOutfit;
  compact?: boolean;
  onExpand?: () => void;
  onInspectGarment?: (g: Garment) => void;
}

/** Visual flat-lay collage showing how the real photos look together head-to-toe */
export function OutfitBoard({
  outfit,
  compact = false,
  onExpand,
  onInspectGarment,
}: OutfitBoardProps) {
  const { outer, top, bottom, dress, shoes, accessories = [] } = outfit.slots;
  const hasTopRow = Boolean(outer || top);
  const designer = DESIGNER_MAP[outfit.designerId];

  const getAccessoryLabel = (g: Garment) => {
    const group = getClosetGroup(g);
    if (group === "bolsas") return "Bolsa";
    const t = `${g.type} ${g.name}`.toLowerCase();
    if (t.includes("paliacate") || t.includes("bandana")) return "Paliacate";
    if (t.includes("gorra")) return "Gorra";
    return "Accesorio";
  };

  const renderPiece = (g: Garment, label: string, imgHeight: string, isHero = false) => {
    const src = compact ? getThumbUrl(g.photoUrl) : g.photoUrl;
    const backSrc = g.backPhotoUrl
      ? compact
        ? getThumbUrl(g.backPhotoUrl)
        : g.backPhotoUrl
      : undefined;
    return (
      <button
        key={g.id}
        type="button"
        onClick={() => onInspectGarment?.(g)}
        className="group relative flex flex-col items-center justify-center rounded-lg bg-white p-2.5 border border-border/70 transition-all hover:border-foreground/40 cursor-pointer"
        title={`Ampliar ${g.name}`}
      >
        {src ? (
          backSrc ? (
            <div className={`relative ${imgHeight} w-full overflow-hidden`}>
              <img
                src={src}
                alt={g.name}
                loading="eager"
                fetchPriority={isHero ? "high" : undefined}
                decoding="async"
                className="absolute inset-0 h-full w-full object-contain transition-all duration-350 ease-out group-hover:opacity-0 group-hover:scale-[0.97]"
              />
              <img
                src={backSrc}
                alt={`${g.name} (espalda)`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-contain opacity-0 scale-[1.03] transition-all duration-350 ease-out group-hover:opacity-100 group-hover:scale-100"
              />
            </div>
          ) : (
            <img
              src={src}
              alt={g.name}
              loading="eager"
              fetchPriority={isHero ? "high" : undefined}
              decoding="async"
              className={`${imgHeight} w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]`}
            />
          )
        ) : (
          <GarmentVisual
            silhouette={g.silhouette}
            colorHex={g.colorHex}
            material={g.material}
            alt={g.name}
            size="md"
            className={`${imgHeight} w-full border-0 bg-transparent`}
          />
        )}
        <span className="mt-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-3">
      <div className="relative rounded-xl border border-border bg-white p-3 sm:p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="accent">Look del día</Badge>
            <span className="font-mono text-[11px] font-medium text-muted-foreground">
              {designer.name}
            </span>
          </div>
          {compact && onExpand && (
            <button
              type="button"
              onClick={onExpand}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/70 px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" />
              Ampliar outfit
            </button>
          )}
        </div>

        {/* Vertical head-to-toe flat-lay grid */}
        <div className="flex flex-col gap-2.5">
          {dress ? (
            <div className={outer ? "grid grid-cols-2 gap-2.5" : "grid grid-cols-1"}>
              {renderPiece(
                dress,
                "Vestido",
                compact ? "h-44 sm:h-52" : "h-64 sm:h-72",
                true
              )}
              {outer &&
                renderPiece(
                  outer,
                  "Capa",
                  compact ? "h-44 sm:h-52" : "h-64 sm:h-72"
                )}
            </div>
          ) : (
            <>
              {hasTopRow && (
                <div
                  className={
                    outer && top
                      ? "grid grid-cols-2 gap-2.5"
                      : "grid grid-cols-1"
                  }
                >
                  {top &&
                    renderPiece(
                      top,
                      "Top",
                      compact ? "h-36 sm:h-40" : "h-52 sm:h-60",
                      true
                    )}
                  {outer &&
                    renderPiece(
                      outer,
                      "Capa",
                      compact ? "h-36 sm:h-40" : "h-52 sm:h-60"
                    )}
                </div>
              )}

              {bottom &&
                renderPiece(
                  bottom,
                  "Inferior",
                  compact ? "h-44 sm:h-52" : "h-64 sm:h-72"
                )}
            </>
          )}

          {shoes &&
            renderPiece(
              shoes,
              "Calzado",
              compact ? "h-28 sm:h-32" : "h-40 sm:h-44"
            )}

          {accessories.length > 0 && (
            <div
              className={
                accessories.length === 1
                  ? "grid grid-cols-1"
                  : accessories.length === 2
                    ? "grid grid-cols-2 gap-2.5"
                    : "grid grid-cols-3 gap-2.5"
              }
            >
              {accessories.map((acc) =>
                renderPiece(
                  acc,
                  getAccessoryLabel(acc),
                  compact ? "h-24 sm:h-28" : "h-32 sm:h-36"
                )
              )}
            </div>
          )}
        </div>

        {/* Bottom 60 / 30 / 10 strip */}
        <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full border border-black/10">
          <div
            style={{
              width: "60%",
              backgroundColor: outfit.score.rule603010.dominant.colorHex,
            }}
          />
          <div
            style={{
              width: outfit.score.rule603010.accent ? "30%" : "40%",
              backgroundColor: outfit.score.rule603010.secondary.colorHex,
            }}
          />
          {outfit.score.rule603010.accent && (
            <div
              style={{
                width: "10%",
                backgroundColor: outfit.score.rule603010.accent.colorHex,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface OutfitLookbookModalProps {
  outfit: GeneratedOutfit | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInspectGarment: (g: Garment) => void;
}

export function OutfitLookbookModal({
  outfit,
  open,
  onOpenChange,
  onInspectGarment,
}: OutfitLookbookModalProps) {
  if (!outfit) return null;
  const designer = DESIGNER_MAP[outfit.designerId];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">
            Vista completa del outfit
          </DialogTitle>
          <DialogDescription>
            {designer.name} · {outfit.score.harmonyLabel} · Armonía{" "}
            {outfit.score.total}/100. Haz clic en cualquier prenda para verla en
            detalle.
          </DialogDescription>
        </DialogHeader>

        <OutfitBoard outfit={outfit} onInspectGarment={onInspectGarment} />

        <p className="text-xs leading-relaxed text-muted-foreground">
          {outfit.score.stylistNote}
        </p>
      </DialogContent>
    </Dialog>
  );
}
