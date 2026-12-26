import { useEffect, useMemo, useRef, useState } from "react";
import { Droplets, Pencil, Plus, Search, SlidersHorizontal, Sparkles, Trash2, X } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { GarmentVisual } from "@/components/garment-visual";
import { getClosetGroup } from "@/lib/closet-groups";
import { cn } from "@/lib/utils";
import {
  CLOSET_GROUP_LABELS,
  CLOSET_GROUP_ORDER,
  ClosetGroup,
  COLOR_FAMILY_LABELS,
  ColorFamily,
  Garment,
  MATERIALS,
  SEASON_LABELS,
  Season,
} from "@/types/closet";

interface WardrobeViewProps {
  wardrobe: Garment[];
  onAdd: () => void;
  onEdit: (garment: Garment) => void;
  onDelete: (id: string) => void;
  onToggleLaundry: (id: string) => void;
  onBuildOutfitWithGarment?: (garment: Garment) => void;
  onInspectGarment: (garment: Garment) => void;
}

export function WardrobeView({
  wardrobe,
  onAdd,
  onEdit,
  onDelete,
  onToggleLaundry,
  onBuildOutfitWithGarment,
  onInspectGarment,
}: WardrobeViewProps) {
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<"all" | ClosetGroup>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [colorFamily, setColorFamily] = useState<string>("all");
  const [fitFilter, setFitFilter] = useState<string>("all");
  const [sizeFilter, setSizeFilter] = useState<string>("all");
  const [material, setMaterial] = useState<string>("all");
  const [season, setSeason] = useState<string>("all");
  const [laundryFilter, setLaundryFilter] = useState<"all" | "available" | "laundry">("all");
  const [pendingDelete, setPendingDelete] = useState<Garment | null>(null);
  const BATCH_SIZE = 16;
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const groupCounts = useMemo(() => {
    const counts = new Map<ClosetGroup, number>();
    for (const g of wardrobe) {
      const grp = getClosetGroup(g);
      counts.set(grp, (counts.get(grp) ?? 0) + 1);
    }
    return counts;
  }, [wardrobe]);

  const activeGroupsList = useMemo(
    () => CLOSET_GROUP_ORDER.filter((grp) => (groupCounts.get(grp) ?? 0) > 0),
    [groupCounts]
  );

  const availableFits = useMemo(
    () =>
      Array.from(
        new Set(wardrobe.map((g) => g.fit).filter((v): v is string => Boolean(v)))
      ).sort(),
    [wardrobe]
  );

  const availableSizes = useMemo(
    () =>
      Array.from(
        new Set(wardrobe.map((g) => g.size).filter((v): v is string => Boolean(v)))
      ).sort(),
    [wardrobe]
  );

  const laundryCount = useMemo(
    () => wardrobe.filter((g) => g.inLaundry).length,
    [wardrobe]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wardrobe.filter((g) => {
      if (activeGroup !== "all" && getClosetGroup(g) !== activeGroup) return false;
      if (laundryFilter === "available" && g.inLaundry) return false;
      if (laundryFilter === "laundry" && !g.inLaundry) return false;
      if (colorFamily !== "all" && g.colorFamily !== colorFamily) return false;
      if (fitFilter !== "all" && g.fit !== fitFilter) return false;
      if (sizeFilter !== "all" && g.size !== sizeFilter) return false;
      if (material !== "all" && g.material !== material) return false;
      if (
        season !== "all" &&
        !g.seasons.includes("todo") &&
        !g.seasons.includes(season as Season)
      )
        return false;
      if (q) {
        const hay = `${g.name} ${g.brand ?? ""} ${g.colorName} ${g.material} ${g.fit ?? ""} ${g.size ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [wardrobe, query, activeGroup, laundryFilter, colorFamily, fitFilter, sizeFilter, material, season]);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [filtered]);

  const visibleItems = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );
  const hasMore = visibleCount < filtered.length;

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(c + BATCH_SIZE, filtered.length));
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, filtered.length]);

  const hasExtraFilters =
    colorFamily !== "all" ||
    fitFilter !== "all" ||
    sizeFilter !== "all" ||
    material !== "all" ||
    season !== "all" ||
    laundryFilter !== "all";

  const isFiltered = hasExtraFilters || activeGroup !== "all" || query.trim().length > 0;

  const clearExtraFilters = () => {
    setColorFamily("all");
    setFitFilter("all");
    setSizeFilter("all");
    setMaterial("all");
    setSeason("all");
    setLaundryFilter("all");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground truncate">
            {isFiltered
              ? `${filtered.length} de ${wardrobe.length} prendas`
              : `${wardrobe.length} prendas`}
            {laundryCount > 0 ? ` · ${laundryCount} lavandería` : ""}
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Mi Armario
          </h2>
        </div>

        <Button variant="accent" size="sm" onClick={onAdd} className="shrink-0 h-9 px-3.5">
          <Plus className="h-4 w-4" />
          <span>Añadir</span>
        </Button>
      </div>

      {/* Search + Category Pills */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar marca, color, prenda..."
              aria-label="Buscar prendas en el armario"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 pr-8 bg-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#204ce5]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <Button
            variant={showFilters || hasExtraFilters ? "default" : "outline"}
            onClick={() => setShowFilters((p) => !p)}
            aria-label="Mostrar u ocultar filtros"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Filtros</span>
            {hasExtraFilters && (
              <span className="ml-1 h-2 w-2 rounded-full bg-[#204ce5]" />
            )}
          </Button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setActiveGroup("all")}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
              activeGroup === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-white text-foreground hover:border-foreground/40"
            )}
          >
            Todo <span className="ml-1 opacity-70 font-mono">{wardrobe.length}</span>
          </button>

          {activeGroupsList.map((grp) => {
            const active = activeGroup === grp;
            return (
              <button
                key={grp}
                type="button"
                onClick={() => setActiveGroup(grp)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                  active
                    ? "border-[#204ce5] bg-[#204ce5] text-white"
                    : "border-border bg-white text-foreground hover:border-foreground/40"
                )}
              >
                {CLOSET_GROUP_LABELS[grp]}{" "}
                <span className="ml-1 opacity-75 font-mono">
                  {groupCounts.get(grp)}
                </span>
              </button>
            );
          })}
        </div>

        {showFilters && (
          <Card className="p-3.5">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 items-center">
              <Select value={colorFamily} onValueChange={setColorFamily}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Color" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos colores</SelectItem>
                  {(Object.keys(COLOR_FAMILY_LABELS) as ColorFamily[]).map((f) => (
                    <SelectItem key={f} value={f}>
                      {COLOR_FAMILY_LABELS[f]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sizeFilter} onValueChange={setSizeFilter}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Talla" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas tallas</SelectItem>
                  {availableSizes.map((s) => (
                    <SelectItem key={s} value={s}>
                      Talla {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={fitFilter} onValueChange={setFitFilter}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Corte" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos cortes</SelectItem>
                  {availableFits.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={material} onValueChange={setMaterial}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Material" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos materiales</SelectItem>
                  {MATERIALS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={season} onValueChange={setSeason}>
                <SelectTrigger className="h-8 text-xs" aria-label="Filtrar por temporada">
                  <SelectValue placeholder="Temporada" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Cualquier clima</SelectItem>
                  {(Object.keys(SEASON_LABELS) as Season[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {SEASON_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={laundryFilter}
                onValueChange={(v) => setLaundryFilter(v as "all" | "available" | "laundry")}
              >
                <SelectTrigger className="h-8 text-xs" aria-label="Filtrar por disponibilidad">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas (estado)</SelectItem>
                  <SelectItem value="available">Solo disponibles</SelectItem>
                  <SelectItem value="laundry">En lavandería ({laundryCount})</SelectItem>
                </SelectContent>
              </Select>

              {hasExtraFilters && (
                <Button variant="ghost" size="sm" onClick={clearExtraFilters}>
                  Limpiar
                </Button>
              )}
            </div>
          </Card>
        )}
      </div>

      {/* Clean Garment Grid */}
      {filtered.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <p className="font-display text-xl font-semibold">
            Sin resultados con esos filtros
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery("");
              setActiveGroup("all");
              clearExtraFilters();
            }}
          >
            Ver todo el armario
          </Button>
        </Card>
      ) : (
        <>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visibleItems.map((g, idx) => (
            <Card
              key={g.id}
              className="group flex flex-col overflow-hidden transition-all hover:border-foreground/35 [content-visibility:auto] [contain-intrinsic-size:auto_290px]"
            >
              <div className="relative p-2.5 pb-0">
                <div className="rounded-lg bg-[#f7f6f2] p-1">
                  <GarmentVisual
                    silhouette={g.silhouette}
                    colorHex={g.colorHex}
                    material={g.material}
                    photoUrl={g.photoUrl}
                    backPhotoUrl={g.backPhotoUrl}
                    alt={g.name}
                    size="md"
                    priority={idx < 8 ? "eager" : "lazy"}
                    className={cn("h-44 sm:h-48 border-0 bg-transparent transition-opacity", g.inLaundry && "opacity-55")}
                    onZoom={() => onInspectGarment(g)}
                  />
                </div>
                {g.inLaundry && (
                  <Badge
                    variant="secondary"
                    className="pointer-events-none absolute left-4 top-4 gap-1 bg-white/90 text-[10px] shadow-xs"
                  >
                    <Droplets className="h-2.5 w-2.5 text-[#204ce5]" />
                    En lavandería
                  </Badge>
                )}
              </div>

              <CardContent className="flex flex-1 flex-col p-3 pt-2.5">
                <div className="flex items-start justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => onInspectGarment(g)}
                    className="line-clamp-1 text-left text-sm font-semibold text-foreground cursor-pointer hover:text-[#204ce5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#204ce5] rounded"
                  >
                    {g.name}
                  </button>
                  <span
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                    style={{ backgroundColor: g.colorHex }}
                    title={g.colorName}
                  />
                </div>

                <p className="mt-0.5 text-xs text-muted-foreground truncate">
                  {[g.brand, g.size ? `T.${g.size}` : "", g.fit]
                    .filter(Boolean)
                    .join(" · ")}
                </p>

                <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-border/70 pt-2">
                  {onBuildOutfitWithGarment && !g.inLaundry ? (
                    <button
                      type="button"
                      onClick={() => onBuildOutfitWithGarment(g)}
                      title="Armar outfit con esta prenda"
                      className="inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium text-[#204ce5] transition-colors hover:bg-[#204ce5] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#204ce5]"
                    >
                      <Sparkles className="h-3 w-3" />
                      Armar look
                    </button>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-0.5">
                    {g.backPhotoUrl && (
                      <Badge variant="muted" className="px-1.5 py-0 text-[9px] mr-0.5">
                        2V
                      </Badge>
                    )}
                    <Tooltip delayDuration={150}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => onToggleLaundry(g.id)}
                          aria-label={
                            g.inLaundry
                              ? `Sacar ${g.name} de lavandería`
                              : `Enviar ${g.name} a lavandería`
                          }
                          aria-pressed={Boolean(g.inLaundry)}
                          className={cn(
                            "inline-flex h-7 w-7 items-center justify-center rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#204ce5]",
                            g.inLaundry
                              ? "bg-[#204ce5]/10 text-[#204ce5]"
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                          )}
                        >
                          <Droplets className="h-3.5 w-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        {g.inLaundry ? "Sacar de lavandería" : "Enviar a lavandería"}
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip delayDuration={150}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => onEdit(g)}
                          aria-label={`Editar ${g.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#204ce5]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top">Editar prenda</TooltipContent>
                    </Tooltip>
                    <Tooltip delayDuration={150}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(g)}
                          aria-label={`Eliminar ${g.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-foreground hover:bg-red-50 hover:text-[#c82d26] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#204ce5]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top">Eliminar prenda</TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {hasMore && (
          <div ref={loadMoreRef} className="flex justify-center pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setVisibleCount((c) => Math.min(c + BATCH_SIZE, filtered.length))
              }
            >
              Cargar más prendas ({filtered.length - visibleItems.length} restantes)
            </Button>
          </div>
        )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold">
              ¿Eliminar prenda?
            </DialogTitle>
            <DialogDescription>
              Se eliminará <span className="font-medium text-foreground">{pendingDelete?.name}</span> de tu armario. Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (pendingDelete) {
                  onDelete(pendingDelete.id);
                  setPendingDelete(null);
                }
              }}
            >
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
