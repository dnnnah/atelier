import { useMemo, useState } from "react";
import { Pencil, Plus, Search, SlidersHorizontal, Trash2, Wand2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  onCombineFrom: (garmentId: string) => void;
  onInspectGarment: (garment: Garment) => void;
}

export function WardrobeView({
  wardrobe,
  onAdd,
  onEdit,
  onDelete,
  onCombineFrom,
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wardrobe.filter((g) => {
      if (activeGroup !== "all" && getClosetGroup(g) !== activeGroup) return false;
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
  }, [wardrobe, query, activeGroup, colorFamily, fitFilter, sizeFilter, material, season]);

  const hasExtraFilters =
    colorFamily !== "all" ||
    fitFilter !== "all" ||
    sizeFilter !== "all" ||
    material !== "all" ||
    season !== "all";

  const clearExtraFilters = () => {
    setColorFamily("all");
    setFitFilter("all");
    setSizeFilter("all");
    setMaterial("all");
    setSeason("all");
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {wardrobe.length} prendas · Haz clic en cualquier foto para ampliarla
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
            Mi Armario
          </h2>
        </div>

        <Button variant="accent" onClick={onAdd}>
          <Plus className="h-4 w-4" />
          Añadir prenda
        </Button>
      </div>

      {/* Category Pill Tabs (matches user's real folders!) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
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

      {/* Search + Collapsible Extra Filters */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar marca, color, prenda..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>

          <Button
            variant={showFilters || hasExtraFilters ? "default" : "outline"}
            onClick={() => setShowFilters((p) => !p)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Filtros</span>
            {hasExtraFilters && (
              <span className="ml-1 h-2 w-2 rounded-full bg-[#204ce5]" />
            )}
          </Button>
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
                <SelectTrigger className="h-8 text-xs">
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
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((g, idx) => (
            <Card
              key={g.id}
              className="group flex flex-col overflow-hidden transition-all hover:border-foreground/35 [content-visibility:auto] [contain-intrinsic-size:auto_290px]"
            >
              <div className="p-2.5 pb-0">
                <GarmentVisual
                  silhouette={g.silhouette}
                  colorHex={g.colorHex}
                  material={g.material}
                  photoUrl={g.photoUrl}
                  backPhotoUrl={g.backPhotoUrl}
                  alt={g.name}
                  size="md"
                  priority={idx < 8 ? "eager" : "lazy"}
                  className="h-44 sm:h-48"
                  onZoom={() => onInspectGarment(g)}
                />
              </div>

              <CardContent className="flex flex-1 flex-col p-3 pt-2.5">
                <div className="flex items-start justify-between gap-1.5">
                  <h4
                    onClick={() => onInspectGarment(g)}
                    className="line-clamp-1 text-sm font-semibold text-foreground cursor-pointer hover:text-[#204ce5]"
                  >
                    {g.name}
                  </h4>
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
                  <button
                    type="button"
                    onClick={() => onCombineFrom(g.id)}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-[#204ce5] hover:text-white cursor-pointer"
                  >
                    <Wand2 className="h-3 w-3" />
                    Combinar
                  </button>

                  <div className="flex items-center gap-0.5">
                    {g.backPhotoUrl && (
                      <Badge variant="muted" className="px-1.5 py-0 text-[9px] mr-0.5">
                        2V
                      </Badge>
                    )}
                    <button
                      type="button"
                      onClick={() => onEdit(g)}
                      title="Editar"
                      className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(g.id)}
                      title="Eliminar"
                      className="rounded p-1 text-muted-foreground hover:bg-red-50 hover:text-[#c82d26] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
