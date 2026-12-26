import { useCallback, useEffect, useState } from "react";
import { Bookmark, Palette, Shirt, Sparkles, Trash2, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ColorStudioView } from "@/components/color-studio-view";
import { DailyOutfitView } from "@/components/daily-outfit-view";
import { DesignersGuideView } from "@/components/designers-guide-view";
import { GarmentFormSheet } from "@/components/garment-form-sheet";
import { WardrobeView } from "@/components/wardrobe-view";
import { DESIGNER_MAP } from "@/data/designers";
import { STARTER_WARDROBE } from "@/data/starter-wardrobe";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getCurrentSeason, scoreOutfit } from "@/lib/color-engine";
import {
  buildOutfitSignature,
  generateDailyOutfit,
  LockedSlots,
} from "@/lib/outfit-generator";
import {
  DesignerHouseId,
  Garment,
  GeneratedOutfit,
  HarmonyRule,
  Occasion,
  SavedOutfit,
  Season,
} from "@/types/closet";

type AppTab = "daily" | "wardrobe" | "color" | "designers";

export default function App() {
  const [wardrobe, setWardrobe] = useLocalStorage<Garment[]>(
    "atelier_wardrobe_real_v6",
    STARTER_WARDROBE
  );
  const [savedOutfits, setSavedOutfits] = useLocalStorage<SavedOutfit[]>(
    "atelier_saved_outfits_v2",
    []
  );

  // Clean up any legacy example keys from previous versions
  useEffect(() => {
    try {
      window.localStorage.removeItem("atelier_wardrobe_v1");
      window.localStorage.removeItem("atelier_wardrobe_v2");
      window.localStorage.removeItem("atelier_wardrobe_v3");
      window.localStorage.removeItem("atelier_wardrobe_real_v4");
      window.localStorage.removeItem("atelier_wardrobe_real_v5");
      window.localStorage.removeItem("atelier_saved_outfits_v1");
    } catch {
      // ignore storage errors
    }
    setWardrobe((prev) => {
      const cleaned = prev.filter(
        (g) =>
          g.brand !== "Pendiente de foto" &&
          g.brand !== "Cápsula base" &&
          !g.id.startsWith("g-coat-") &&
          !g.id.startsWith("g-trench-") &&
          !g.id.startsWith("g-blazer-") &&
          !g.id.startsWith("g-jacket-") &&
          !g.id.startsWith("g-trouser-") &&
          !g.id.startsWith("g-jeans-") &&
          !g.id.startsWith("g-skirt-") &&
          !g.id.startsWith("g-dress-") &&
          !g.id.startsWith("g-shoe-") &&
          !g.id.startsWith("g-acc-")
      );
      return cleaned.length === prev.length ? prev : cleaned;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [activeTab, setActiveTab] = useState<AppTab>("daily");
  const [designerId, setDesignerId] = useState<DesignerHouseId>("libre");
  const [rule, setRule] = useState<HarmonyRule>("auto");
  const [season, setSeason] = useState<Season>(() => getCurrentSeason());
  const [occasion, setOccasion] = useState<Occasion>("diario");
  const [locked, setLocked] = useState<LockedSlots>({});
  const [outfit, setOutfit] = useState<GeneratedOutfit | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const [studioAnchorId, setStudioAnchorId] = useState<string>(
    wardrobe[0]?.id ?? ""
  );

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingGarment, setEditingGarment] = useState<Garment | null>(null);

  const regenerate = useCallback(
    (overrides?: {
      wardrobe?: Garment[];
      designerId?: DesignerHouseId;
      rule?: HarmonyRule;
      season?: Season;
      occasion?: Occasion;
      locked?: LockedSlots;
    }) => {
      const next = generateDailyOutfit({
        wardrobe: overrides?.wardrobe ?? wardrobe,
        designerId: overrides?.designerId ?? designerId,
        rule: overrides?.rule ?? rule,
        season: overrides?.season ?? season,
        occasion: overrides?.occasion ?? occasion,
        locked: overrides?.locked ?? locked,
        excludeSignature: outfit ? buildOutfitSignature(outfit.slots) : undefined,
      });
      setOutfit(next);
      setJustSaved(false);
    },
    [wardrobe, designerId, rule, season, occasion, locked, outfit]
  );

  // Generate initial outfit once on mount
  useEffect(() => {
    if (!outfit && wardrobe.length >= 2) {
      const initial = generateDailyOutfit({
        wardrobe,
        designerId,
        rule,
        season,
        occasion,
      });
      setOutfit(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleLock = (
    slot: keyof GeneratedOutfit["slots"],
    garment: Garment
  ) => {
    setLocked((prev) => {
      const next = { ...prev };
      if (next[slot]) {
        delete next[slot];
      } else {
        next[slot] = garment;
      }
      return next;
    });
  };

  const handleSwapSlot = (
    slot: keyof GeneratedOutfit["slots"],
    garment: Garment
  ) => {
    if (!outfit) return;
    const nextSlots = { ...outfit.slots, [slot]: garment };
    const pieces = [
      nextSlots.outer,
      nextSlots.top,
      nextSlots.bottom,
      nextSlots.dress,
      nextSlots.shoes,
      nextSlots.accessory,
    ].filter((g): g is Garment => Boolean(g));
    const score = scoreOutfit(pieces, DESIGNER_MAP[designerId], rule, season);
    setOutfit({
      ...outfit,
      slots: nextSlots,
      score,
    });
    setJustSaved(false);
  };

  const handleSaveOutfit = () => {
    if (!outfit) return;
    const pieces = [
      outfit.slots.outer,
      outfit.slots.top,
      outfit.slots.bottom,
      outfit.slots.dress,
      outfit.slots.shoes,
      outfit.slots.accessory,
    ].filter((g): g is Garment => Boolean(g));

    const colors: SavedOutfit["colors"] = [
      {
        hex: outfit.score.rule603010.dominant.colorHex,
        name: outfit.score.rule603010.dominant.colorName,
        pct: outfit.score.rule603010.accent ? 60 : 60,
      },
      {
        hex: outfit.score.rule603010.secondary.colorHex,
        name: outfit.score.rule603010.secondary.colorName,
        pct: outfit.score.rule603010.accent ? 30 : 40,
      },
    ];
    if (outfit.score.rule603010.accent) {
      colors.push({
        hex: outfit.score.rule603010.accent.colorHex,
        name: outfit.score.rule603010.accent.colorName,
        pct: 10,
      });
    }

    const entry: SavedOutfit = {
      id: `saved-${Date.now()}`,
      savedAt: new Date().toISOString(),
      label: new Intl.DateTimeFormat("es-ES", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date()),
      designerId: outfit.designerId,
      harmonyLabel: outfit.score.harmonyLabel,
      score: outfit.score.total,
      garmentIds: pieces.map((g) => g.id),
      colors,
      stylistNote: outfit.score.stylistNote,
    };

    setSavedOutfits((prev) => [entry, ...prev]);
    setJustSaved(true);
  };

  const handleLoadSavedOutfit = (saved: SavedOutfit) => {
    const items = saved.garmentIds
      .map((id) => wardrobe.find((g) => g.id === id))
      .filter((g): g is Garment => Boolean(g));
    if (items.length < 2) return;

    const slots: GeneratedOutfit["slots"] = {};
    const shoes = items.find((g) => g.category === "calzado");
    if (shoes) slots.shoes = shoes;
    const outer = items.find((g) => g.category === "abrigos");
    const top = items.find((g) => g.category === "tops");
    const bottom = items.find((g) => g.category === "inferiores");
    const dress = items.find((g) => g.category === "vestidos");
    const accessory = items.find((g) => g.category === "accesorios");

    if (outer) slots.outer = outer;
    if (dress) slots.dress = dress;
    else {
      if (top) slots.top = top;
      if (bottom) slots.bottom = bottom;
    }
    if (accessory) slots.accessory = accessory;

    const score = scoreOutfit(
      items,
      DESIGNER_MAP[saved.designerId],
      rule,
      season
    );
    setDesignerId(saved.designerId);
    setOutfit({
      id: saved.id,
      date: saved.savedAt,
      designerId: saved.designerId,
      ruleRequested: rule,
      season,
      occasion,
      slots,
      score,
    });
    setActiveTab("daily");
  };

  const handleSaveGarment = (garment: Garment) => {
    setWardrobe((prev) => {
      const exists = prev.some((g) => g.id === garment.id);
      if (exists) {
        return prev.map((g) => (g.id === garment.id ? garment : g));
      }
      return [garment, ...prev];
    });
  };

  const handleDeleteGarment = (id: string) => {
    setWardrobe((prev) => prev.filter((g) => g.id !== id));
    setLocked((prev) => {
      const next = { ...prev };
      (Object.keys(next) as (keyof LockedSlots)[]).forEach((k) => {
        if (next[k]?.id === id) delete next[k];
      });
      return next;
    });
  };

  const handleToggleLaundry = (id: string) => {
    setWardrobe((prev) =>
      prev.map((g) => (g.id === id ? { ...g, inLaundry: !g.inLaundry } : g))
    );
  };

  const handleBuildOutfitWithPair = (anchor: Garment, companion: Garment) => {
    const slotOf = (g: Garment): keyof LockedSlots => {
      if (g.category === "abrigos") return "outer";
      if (g.category === "tops") return "top";
      if (g.category === "inferiores") return "bottom";
      if (g.category === "vestidos") return "dress";
      if (g.category === "calzado") return "shoes";
      return "accessory";
    };
    const nextLocked: LockedSlots = {
      [slotOf(anchor)]: anchor,
      [slotOf(companion)]: companion,
    };
    setLocked(nextLocked);
    regenerate({ locked: nextLocked });
    setActiveTab("daily");
  };

  const handleApplyDesigner = (id: DesignerHouseId) => {
    setDesignerId(id);
    setLocked({});
    regenerate({ designerId: id, locked: {} });
    setActiveTab("daily");
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground">
        {/* Top Editorial Navigation */}
        <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setActiveTab("daily")}
              className="flex items-baseline gap-2.5 text-left cursor-pointer"
            >
              <span className="font-display text-2xl font-medium tracking-[0.14em] text-foreground">
                ATELIER
              </span>
              <span className="hidden text-[11px] uppercase tracking-[0.14em] text-muted-foreground sm:inline">
                Estudio de Color
              </span>
            </button>

            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Bookmark className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Guardados</span>
                    <Badge variant="secondary" className="ml-0.5 px-1.5 py-0 text-[10px]">
                      {savedOutfits.length}
                    </Badge>
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Outfits guardados</SheetTitle>
                    <SheetDescription>
                      Historial de combinaciones guardadas desde tu armario.
                    </SheetDescription>
                  </SheetHeader>

                  <div className="mt-5 space-y-3">
                    {savedOutfits.length === 0 ? (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        Aún no has guardado ningún outfit. Pulsa «Guardar look»
                        en la vista del día.
                      </p>
                    ) : (
                      savedOutfits.map((saved) => (
                        <Card key={saved.id} className="p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-medium text-foreground">
                                {saved.label}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {DESIGNER_MAP[saved.designerId].name} ·{" "}
                                {saved.harmonyLabel}
                              </p>
                            </div>
                            <Badge>{saved.score}</Badge>
                          </div>

                          <div className="flex h-5 w-full overflow-hidden rounded border border-black/10">
                            {saved.colors.map((c) => (
                              <div
                                key={`${saved.id}-${c.name}`}
                                style={{
                                  width: `${c.pct}%`,
                                  backgroundColor: c.hex,
                                }}
                                title={`${c.pct}% ${c.name}`}
                              />
                            ))}
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => handleLoadSavedOutfit(saved)}
                            >
                              Cargar look
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                setSavedOutfits((prev) =>
                                  prev.filter((o) => o.id !== saved.id)
                                )
                              }
                              aria-label="Eliminar outfit guardado"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as AppTab)}
          >
            <div className="overflow-x-auto pb-1">
              <TabsList className="w-full justify-start sm:w-auto">
                <TabsTrigger value="daily" className="gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  Outfit del Día
                </TabsTrigger>
                <TabsTrigger value="wardrobe" className="gap-1.5">
                  <Shirt className="h-3.5 w-3.5" />
                  Mi Armario ({wardrobe.length})
                </TabsTrigger>
                <TabsTrigger value="color" className="gap-1.5">
                  <Palette className="h-3.5 w-3.5" />
                  Estudio de Color
                </TabsTrigger>
                <TabsTrigger value="designers" className="gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  Diseñadores
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="daily">
              <DailyOutfitView
                wardrobe={wardrobe}
                outfit={outfit}
                designerId={designerId}
                rule={rule}
                season={season}
                occasion={occasion}
                locked={locked}
                onDesignerChange={(id) => {
                  setDesignerId(id);
                  regenerate({ designerId: id });
                }}
                onRuleChange={(r) => {
                  setRule(r);
                  regenerate({ rule: r });
                }}
                onSeasonChange={(s) => {
                  setSeason(s);
                  regenerate({ season: s });
                }}
                onOccasionChange={(o) => {
                  setOccasion(o);
                  regenerate({ occasion: o });
                }}
                onGenerate={() => regenerate()}
                onToggleLock={handleToggleLock}
                onSwapSlot={handleSwapSlot}
                onSaveOutfit={handleSaveOutfit}
                justSaved={justSaved}
              />
            </TabsContent>

            <TabsContent value="wardrobe">
              <WardrobeView
                wardrobe={wardrobe}
                onAdd={() => {
                  setEditingGarment(null);
                  setSheetOpen(true);
                }}
                onEdit={(g) => {
                  setEditingGarment(g);
                  setSheetOpen(true);
                }}
                onDelete={handleDeleteGarment}
                onToggleLaundry={handleToggleLaundry}
                onCombineFrom={(id) => {
                  setStudioAnchorId(id);
                  setActiveTab("color");
                }}
                onResetStarter={() => {
                  setWardrobe(STARTER_WARDROBE);
                  setLocked({});
                }}
                onImportJson={(imported) => {
                  setWardrobe(imported);
                  setLocked({});
                }}
              />
            </TabsContent>

            <TabsContent value="color">
              <ColorStudioView
                wardrobe={wardrobe}
                anchorId={studioAnchorId}
                designerId={designerId}
                onSelectAnchor={setStudioAnchorId}
                onBuildOutfitWithPair={handleBuildOutfitWithPair}
              />
            </TabsContent>

            <TabsContent value="designers">
              <DesignersGuideView
                activeDesignerId={designerId}
                onApplyDesigner={handleApplyDesigner}
              />
            </TabsContent>
          </Tabs>
        </main>

        {/* Add / Edit Garment Drawer */}
        <GarmentFormSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          initialGarment={editingGarment}
          onSave={handleSaveGarment}
        />

        <footer className="mt-12 border-t border-border py-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
            <p className="font-display text-sm tracking-wider text-foreground">
              ATELIER
            </p>
            <p>
              Construido con Bun, TypeScript, Tailwind CSS y shadcn/ui · Todos
              tus datos se guardan localmente en tu navegador.
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
