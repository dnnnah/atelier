import { useEffect, useMemo, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { GarmentVisual } from "@/components/garment-visual";
import { FASHION_COLOR_PRESETS } from "@/data/color-presets";
import { classifyColorFromHex } from "@/lib/color-engine";
import { cn } from "@/lib/utils";
import {
  CATEGORY_LABELS,
  Category,
  COLOR_FAMILY_LABELS,
  ColorFamily,
  GARMENT_TYPES_BY_CATEGORY,
  Garment,
  Material,
  MATERIALS,
  OCCASION_LABELS,
  Occasion,
  SEASON_LABELS,
  Season,
  TEMPERATURE_LABELS,
  Temperature,
} from "@/types/closet";

interface GarmentFormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialGarment?: Garment | null;
  onSave: (garment: Garment) => void;
}

const ALL_SEASONS: Season[] = ["primavera", "verano", "otono", "invierno", "todo"];
const ALL_OCCASIONS: Occasion[] = ["diario", "oficina", "noche", "casual"];

export function GarmentFormSheet({
  open,
  onOpenChange,
  initialGarment,
  onSave,
}: GarmentFormSheetProps) {
  const isEditing = Boolean(initialGarment);
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("tops");
  const [type, setType] = useState(GARMENT_TYPES_BY_CATEGORY.tops[0].type);
  const [material, setMaterial] = useState<Material>("Algodón");
  const [colorName, setColorName] = useState("Blanco hueso");
  const [colorHex, setColorHex] = useState("#F0EAE0");
  const [colorFamily, setColorFamily] = useState<ColorFamily>("crema");
  const [temperature, setTemperature] = useState<Temperature>("neutro");
  const [seasons, setSeasons] = useState<Season[]>(["todo"]);
  const [occasions, setOccasions] = useState<Occasion[]>(["diario"]);
  const [brand, setBrand] = useState("");
  const [fit, setFit] = useState("");
  const [size, setSize] = useState("");
  const [notes, setNotes] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    if (initialGarment) {
      setName(initialGarment.name);
      setCategory(initialGarment.category);
      setType(initialGarment.type);
      setMaterial(initialGarment.material);
      setColorName(initialGarment.colorName);
      setColorHex(initialGarment.colorHex);
      setColorFamily(initialGarment.colorFamily);
      setTemperature(initialGarment.temperature);
      setSeasons(initialGarment.seasons);
      setOccasions(initialGarment.occasions);
      setBrand(initialGarment.brand ?? "");
      setFit(initialGarment.fit ?? "");
      setSize(initialGarment.size ?? "");
      setNotes(initialGarment.notes ?? "");
      setPhotoUrl(initialGarment.photoUrl);
    } else {
      setName("");
      setCategory("tops");
      setType(GARMENT_TYPES_BY_CATEGORY.tops[0].type);
      setMaterial("Algodón");
      setColorName("Blanco hueso");
      setColorHex("#F0EAE0");
      setColorFamily("crema");
      setTemperature("neutro");
      setSeasons(["todo"]);
      setOccasions(["diario"]);
      setBrand("");
      setFit("Regular");
      setSize("M");
      setNotes("");
      setPhotoUrl(undefined);
    }
  }, [open, initialGarment]);

  const typeOptions = useMemo(
    () => GARMENT_TYPES_BY_CATEGORY[category],
    [category]
  );

  const selectedSilhouette = useMemo(() => {
    return (
      typeOptions.find((t) => t.type === type)?.silhouette ??
      typeOptions[0].silhouette
    );
  }, [typeOptions, type]);

  const handleCategoryChange = (next: Category) => {
    setCategory(next);
    setType(GARMENT_TYPES_BY_CATEGORY[next][0].type);
  };

  const handleCustomHexChange = (hex: string) => {
    setColorHex(hex);
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      const detected = classifyColorFromHex(hex);
      setColorFamily(detected.family);
      setTemperature(detected.temperature);
    }
  };

  const toggleSeason = (s: Season) => {
    setSeasons((prev) => {
      if (s === "todo") return ["todo"];
      const filtered = prev.filter((item) => item !== "todo");
      if (filtered.includes(s)) {
        const next = filtered.filter((item) => item !== s);
        return next.length ? next : ["todo"];
      }
      return [...filtered, s];
    });
  };

  const toggleOccasion = (o: Occasion) => {
    setOccasions((prev) => {
      if (prev.includes(o)) {
        const next = prev.filter((item) => item !== o);
        return next.length ? next : ["diario"];
      }
      return [...prev, o];
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || `${type} ${colorName.toLowerCase()}`;
    const saved: Garment = {
      id: initialGarment?.id ?? `g-${Date.now()}`,
      name: finalName,
      category,
      type,
      silhouette: selectedSilhouette,
      material,
      colorName: colorName.trim() || COLOR_FAMILY_LABELS[colorFamily],
      colorHex,
      colorFamily,
      temperature,
      seasons,
      occasions,
      brand: brand.trim() || undefined,
      fit: fit.trim() || undefined,
      size: size.trim() || undefined,
      notes: notes.trim() || undefined,
      photoUrl,
      backPhotoUrl: initialGarment?.backPhotoUrl,
      inLaundry: initialGarment?.inLaundry ?? false,
      wearCount: initialGarment?.wearCount ?? 0,
      createdAt: initialGarment?.createdAt ?? new Date().toISOString(),
    };
    onSave(saved);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            {isEditing ? "Editar prenda" : "Añadir prenda al armario"}
          </SheetTitle>
          <SheetDescription>
            Puedes usar la silueta vectorial con color real ahora y subir la foto
            cuando la tengas.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Preview + optional photo */}
          <div className="flex items-center gap-4">
            <GarmentVisual
              silhouette={selectedSilhouette}
              colorHex={colorHex}
              material={material}
              photoUrl={photoUrl}
              alt={name || type}
              className="h-24 w-24 shrink-0"
            />
            <div className="flex-1 space-y-2">
              <p className="text-xs text-muted-foreground">
                {photoUrl
                  ? "Foto cargada en esta prenda."
                  : "Sin foto todavía: mostramos su silueta y color."}
              </p>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="h-3.5 w-3.5" />
                  {photoUrl ? "Cambiar foto" : "Subir foto"}
                </Button>
                {photoUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPhotoUrl(undefined)}
                  >
                    <X className="h-3.5 w-3.5" />
                    Quitar
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="garment-name">Nombre de la prenda</Label>
            <Input
              id="garment-name"
              placeholder="Ej. Blazer sastre camel"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Categoría</Label>
              <Select
                value={category}
                onValueChange={(v) => handleCategoryChange(v as Category)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CATEGORY_LABELS) as Category[]).map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Tipo de prenda</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map((item) => (
                    <SelectItem key={item.type} value={item.type}>
                      {item.type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Material</Label>
              <Select
                value={material}
                onValueChange={(v) => setMaterial(v as Material)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATERIALS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="garment-brand">Marca (opcional)</Label>
              <Input
                id="garment-brand"
                placeholder="Ej. Zara, Bershka, Lefties..."
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="garment-fit">Corte</Label>
              <Input
                id="garment-fit"
                placeholder="Ej. Regular, Slim, Cropped"
                value={fit}
                onChange={(e) => setFit(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="garment-size">Talla</Label>
              <Input
                id="garment-size"
                placeholder="Ej. XS, S, M, L"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              />
            </div>
          </div>

          {/* Color palette picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label>Color principal</Label>
              <span className="font-mono text-[11px] text-muted-foreground">
                {colorHex.toUpperCase()} · {TEMPERATURE_LABELS[temperature]}
              </span>
            </div>
            <div className="grid grid-cols-8 gap-1.5">
              {FASHION_COLOR_PRESETS.map((preset) => {
                const active =
                  preset.hex.toLowerCase() === colorHex.toLowerCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    title={preset.name}
                    onClick={() => {
                      setColorHex(preset.hex);
                      setColorName(preset.name);
                      setColorFamily(preset.family);
                      setTemperature(preset.temperature);
                    }}
                    className={cn(
                      "h-7 w-full rounded-md border transition-transform cursor-pointer hover:scale-105",
                      active
                        ? "ring-2 ring-primary ring-offset-2 border-primary"
                        : "border-black/15"
                    )}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}
            </div>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Input
                placeholder="Nombre del tono"
                value={colorName}
                onChange={(e) => setColorName(e.target.value)}
              />
              <input
                type="color"
                aria-label="Elegir color personalizado"
                value={colorHex}
                onChange={(e) => handleCustomHexChange(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded-md border border-input bg-card p-1"
              />
            </div>
          </div>

          {/* Seasons */}
          <div className="space-y-2">
            <Label>Temporada</Label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SEASONS.map((s) => {
                const active = seasons.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSeason(s)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-secondary"
                    )}
                  >
                    {SEASON_LABELS[s]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Occasions */}
          <div className="space-y-2">
            <Label>Ocasión</Label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_OCCASIONS.map((o) => {
                const active = occasions.includes(o);
                return (
                  <button
                    key={o}
                    type="button"
                    onClick={() => toggleOccasion(o)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-secondary"
                    )}
                  >
                    {OCCASION_LABELS[o]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="garment-notes">Notas de estilo (opcional)</Label>
            <Input
              id="garment-notes"
              placeholder="Ej. Queda muy bien con mocasines o capa gris"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">
              {isEditing ? "Guardar cambios" : "Añadir prenda"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
