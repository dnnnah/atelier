import { useMemo, useRef, useState } from "react";
import {
  Download,
  LayoutGrid,
  ListTree,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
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
import { cn } from "@/lib/utils";
import {
  CATEGORY_LABELS,
  Category,
  COLOR_FAMILY_LABELS,
  ColorFamily,
  Garment,
  MATERIALS,
  OCCASION_LABELS,
  Occasion,
  SEASON_LABELS,
  Season,
  TEMPERATURE_LABELS,
  Temperature,
} from "@/types/closet";

interface WardrobeViewProps {
  wardrobe: Garment[];
  onAdd: () => void;
  onEdit: (garment: Garment) => void;
  onDelete: (id: string) => void;
  onToggleLaundry: (id: string) => void;
  onCombineFrom: (garmentId: string) => void;
  onResetStarter: () => void;
  onImportJson: (garments: Garment[]) => void;
}

export function WardrobeView({
  wardrobe,
  onAdd,
  onEdit,
  onDelete,
  onToggleLaundry,
  onCombineFrom,
  onResetStarter,
  onImportJson,
}: WardrobeViewProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [garmentType, setGarmentType] = useState<string>("all");
  const [material, setMaterial] = useState<string>("all");
  const [season, setSeason] = useState<string>("all");
  const [temperature, setTemperature] = useState<string>("all");
  const [colorFamily, setColorFamily] = useState<string>("all");
  const [occasion, setOccasion] = useState<string>("all");
  const [fitFilter, setFitFilter] = useState<string>("all");
  const [sizeFilter, setSizeFilter] = useState<string>("all");
  const [onlyWithPhoto, setOnlyWithPhoto] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"grid" | "grouped">("grid");
  const importRef = useRef<HTMLInputElement>(null);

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

  const availableTypes = useMemo(() => {
    const filteredByCat =
      category === "all"
        ? wardrobe
        : wardrobe.filter((g) => g.category === category);
    return Array.from(new Set(filteredByCat.map((g) => g.type))).sort();
  }, [wardrobe, category]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wardrobe.filter((g) => {
      if (category !== "all" && g.category !== category) return false;
      if (garmentType !== "all" && g.type !== garmentType) return false;
      if (material !== "all" && g.material !== material) return false;
      if (
        season !== "all" &&
        !g.seasons.includes("todo") &&
        !g.seasons.includes(season as Season)
      )
        return false;
      if (temperature !== "all" && g.temperature !== temperature) return false;
      if (colorFamily !== "all" && g.colorFamily !== colorFamily) return false;
      if (occasion !== "all" && !g.occasions.includes(occasion as Occasion))
        return false;
      if (fitFilter !== "all" && g.fit !== fitFilter) return false;
      if (sizeFilter !== "all" && g.size !== sizeFilter) return false;
      if (onlyWithPhoto && !g.photoUrl) return false;
      if (q) {
        const hay = `${g.name} ${g.type} ${g.material} ${g.colorName} ${g.brand ?? ""} ${g.fit ?? ""} ${g.size ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    wardrobe,
    query,
    category,
    garmentType,
    material,
    season,
    temperature,
    colorFamily,
    occasion,
    fitFilter,
    sizeFilter,
    onlyWithPhoto,
  ]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<Category, Garment[]>();
    for (const g of filtered) {
      const list = map.get(g.category) ?? [];
      list.push(g);
      map.set(g.category, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const hasFilters =
    query ||
    category !== "all" ||
    garmentType !== "all" ||
    material !== "all" ||
    season !== "all" ||
    temperature !== "all" ||
    colorFamily !== "all" ||
    occasion !== "all" ||
    fitFilter !== "all" ||
    sizeFilter !== "all" ||
    onlyWithPhoto;

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setGarmentType("all");
    setMaterial("all");
    setSeason("all");
    setTemperature("all");
    setColorFamily("all");
    setOccasion("all");
    setFitFilter("all");
    setSizeFilter("all");
    setOnlyWithPhoto(false);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(wardrobe, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mi-armario-atelier.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].id) {
          onImportJson(parsed as Garment[]);
        }
      } catch {
        // invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const renderCard = (g: Garment) => (
    <Card
      key={g.id}
      className={cn(
        "group flex flex-col overflow-hidden transition-all hover:border-foreground/30",
        g.inLaundry && "opacity-60"
      )}
    >
      <div className="p-3 pb-0">
        <GarmentVisual
          silhouette={g.silhouette}
          colorHex={g.colorHex}
          material={g.material}
          photoUrl={g.photoUrl}
          backPhotoUrl={g.backPhotoUrl}
          alt={g.name}
          size="md"
          className="h-40"
        />
      </div>

      <CardContent className="flex flex-1 flex-col p-3.5 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="truncate text-sm font-medium text-foreground">
              {g.name}
            </h4>
            <p className="text-xs text-muted-foreground">
              {g.brand && g.brand !== "Pendiente de foto"
                ? `${g.brand} · `
                : ""}
              {g.fit ? `${g.fit} · ` : ""}
              {g.material}
            </p>
          </div>
          <span
            className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-black/15"
            style={{ backgroundColor: g.colorHex }}
            title={`${g.colorName} (${g.colorHex})`}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1">
          <Badge
            variant={
              g.temperature === "calido"
                ? "warm"
                : g.temperature === "frio"
                  ? "cool"
                  : "muted"
            }
          >
            {g.colorName}
          </Badge>
          {g.size && (
            <Badge variant="outline" className="text-[10px]">
              Talla {g.size}
            </Badge>
          )}
          {g.backPhotoUrl && (
            <Badge variant="secondary" className="text-[10px]">
              2 vistas
            </Badge>
          )}
          {!g.size &&
            g.seasons.slice(0, 1).map((s) => (
              <Badge key={s} variant="outline" className="text-[10px]">
                {SEASON_LABELS[s]}
              </Badge>
            ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-1 border-t border-border/70 pt-2.5 mt-3">
          <button
            type="button"
            onClick={() => onCombineFrom(g.id)}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
          >
            <Wand2 className="h-3 w-3" />
            Combinar
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => onToggleLaundry(g.id)}
              title={
                g.inLaundry
                  ? "Marcar como disponible"
                  : "Marcar en lavandería (omitir en outfits)"
              }
              className={cn(
                "rounded px-1.5 py-1 text-[10px] font-medium transition-colors cursor-pointer",
                g.inLaundry
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {g.inLaundry ? "En uso" : "Activa"}
            </button>
            <button
              type="button"
              onClick={() => onEdit(g)}
              title="Editar prenda o subir foto"
              className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(g.id)}
              title="Eliminar prenda"
              className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {wardrobe.length} prendas ·{" "}
            {wardrobe.filter((g) => Boolean(g.photoUrl)).length} con foto real ·{" "}
            {wardrobe.filter((g) => !g.photoUrl).length} con silueta provisional
          </p>
          <h2 className="font-display mt-1 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            Mi Armario
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Filtra por categoría, tipo, material, temporada o color. Puedes
            subir las fotos reales más adelante editando cada prenda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => importRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Importar
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            Exportar
          </Button>
          <Button onClick={onAdd}>
            <Plus className="h-4 w-4" />
            Añadir prenda
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, material o tono..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={onlyWithPhoto ? "default" : "outline"}
              size="sm"
              onClick={() => setOnlyWithPhoto((p) => !p)}
            >
              Solo con foto ({wardrobe.filter((g) => Boolean(g.photoUrl)).length})
            </Button>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            )}
            <div className="inline-flex rounded-md border border-border bg-secondary/50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "rounded px-2.5 py-1 text-xs font-medium inline-flex items-center gap-1 cursor-pointer",
                  viewMode === "grid"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Cuadrícula
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grouped")}
                className={cn(
                  "rounded px-2.5 py-1 text-xs font-medium inline-flex items-center gap-1 cursor-pointer",
                  viewMode === "grouped"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground"
                )}
              >
                <ListTree className="h-3.5 w-3.5" />
                Categorías
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-9">
          <Select
            value={category}
            onValueChange={(v) => {
              setCategory(v);
              setGarmentType("all");
            }}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas categorías</SelectItem>
              {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                <SelectItem key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={garmentType} onValueChange={setGarmentType}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tipos</SelectItem>
              {availableTypes.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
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
              <SelectItem value="all">Todas temporadas</SelectItem>
              {(Object.keys(SEASON_LABELS) as Season[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {SEASON_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={colorFamily} onValueChange={setColorFamily}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Color" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los colores</SelectItem>
              {(Object.keys(COLOR_FAMILY_LABELS) as ColorFamily[]).map((f) => (
                <SelectItem key={f} value={f}>
                  {COLOR_FAMILY_LABELS[f]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={temperature} onValueChange={setTemperature}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Subtono" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Cualquier subtono</SelectItem>
              {(Object.keys(TEMPERATURE_LABELS) as Temperature[]).map((t) => (
                <SelectItem key={t} value={t}>
                  {TEMPERATURE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={occasion} onValueChange={setOccasion}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Ocasión" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toda ocasión</SelectItem>
              {(Object.keys(OCCASION_LABELS) as Occasion[]).map((o) => (
                <SelectItem key={o} value={o}>
                  {OCCASION_LABELS[o]}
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
        </div>
      </Card>

      {/* Results */}
      {filtered.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <p className="font-display text-2xl text-foreground">
            No hay prendas que coincidan
          </p>
          <p className="text-sm text-muted-foreground">
            Prueba ajustando los filtros o añade una nueva prenda a tu armario.
          </p>
          <div className="flex justify-center gap-2 pt-1">
            {hasFilters && (
              <Button variant="outline" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            )}
            <Button variant="secondary" onClick={onResetStarter}>
              <RotateCcw className="h-4 w-4" />
              Restaurar cápsula base
            </Button>
          </div>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map(renderCard)}
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByCategory.map(([cat, items]) => (
            <section key={cat} className="space-y-3">
              <div className="flex items-baseline justify-between border-b border-border pb-2">
                <h3 className="font-display text-2xl font-medium text-foreground">
                  {CATEGORY_LABELS[cat]}
                </h3>
                <span className="font-mono text-xs text-muted-foreground">
                  {items.length} {items.length === 1 ? "prenda" : "prendas"}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map(renderCard)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
