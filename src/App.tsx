import { lazy, Suspense, useCallback, useEffect, useState } from "react";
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
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DailyOutfitView } from "@/components/daily-outfit-view";
import { GarmentLightbox } from "@/components/garment-lightbox";
import { OutfitLookbookModal } from "@/components/outfit-lookbook-modal";

const ColorStudioView = lazy(() =>
  import("@/components/color-studio-view").then((m) => ({ default: m.ColorStudioView }))
);
const DesignersGuideView = lazy(() =>
  import("@/components/designers-guide-view").then((m) => ({ default: m.DesignersGuideView }))
);
const GarmentFormSheet = lazy(() =>
  import("@/components/garment-form-sheet").then((m) => ({ default: m.GarmentFormSheet }))
);
const WardrobeView = lazy(() =>
  import("@/components/wardrobe-view").then((m) => ({ default: m.WardrobeView }))
);
import { DESIGNER_MAP } from "@/data/designers";
import { STARTER_WARDROBE } from "@/data/starter-wardrobe";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getCurrentSeason, evaluatePairCompatibility, scoreOutfit } from "@/lib/color-engine";
import { AccessoryKind, getAccessoryKind } from "@/lib/closet-groups";
import {
  buildOutfitSignature,
  generateDailyOutfit,
  LockedSlots,
} from "@/lib/outfit-generator";
import { extractMainOutfitPairs, getDefaultWeatherForSeason } from "@/lib/style-rules";
import {
  DEFAULT_STYLE_PROFILE,
  DesignerHouseId,
  Garment,
  GeneratedOutfit,
  HarmonyRule,
  Occasion,
  SavedOutfit,
  Season,
  StyleProfile,
  StyleVibe,
  WeatherCondition,
} from "@/types/closet";

type AppTab = "daily" | "wardrobe" | "color" | "designers";

export default function App() {
  const [wardrobe, setWardrobe] = useLocalStorage<Garment[]>(
    "atelier_wardrobe_real_v7",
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
      window.localStorage.removeItem("atelier_wardrobe_real_v6");
      window.localStorage.removeItem("atelier_saved_outfits_v1");
    } catch {
      // ignore storage errors
    }
    setWardrobe((prev) => {
      let changed = false;
      const cleaned = prev
        .filter(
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
        )
        .map((g) => {
          const toWebp = (url?: string) =>
            url && url.startsWith("/img/") && url.endsWith(".jpeg")
              ? url.replace(/\.jpeg$/, ".webp")
              : url;
          const nextPhotoUrl = toWebp(g.photoUrl);
          const nextBackPhotoUrl =
            g.id === "pl-ca-s-vyb" ? undefined : toWebp(g.backPhotoUrl);
          const nextNotes =
            g.id === "pl-ca-s-vyb" &&
            g.notes?.includes("Potential Research")
              ? "Manga ranglán verde oliva con cuerpo crudo y detalle 'Standard' al frente."
              : g.notes;

          if (
            nextPhotoUrl !== g.photoUrl ||
            nextBackPhotoUrl !== g.backPhotoUrl ||
            nextNotes !== g.notes
          ) {
            changed = true;
            return {
              ...g,
              photoUrl: nextPhotoUrl,
              backPhotoUrl: nextBackPhotoUrl,
              notes: nextNotes,
            };
          }
          return g;
        });

      if (cleaned.length !== prev.length) changed = true;

      // Sync any newly added garments from STARTER_WARDROBE automatically
      const existingIds = new Set(cleaned.map((g) => g.id));
      const missingStarter = STARTER_WARDROBE.filter(
        (g) => !existingIds.has(g.id)
      );
      if (missingStarter.length > 0) {
        changed = true;
        return [...cleaned, ...missingStarter];
      }

      return changed ? cleaned : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [activeTab, setActiveTab] = useState<AppTab>("daily");
  const [designerId, setDesignerId] = useState<DesignerHouseId>("libre");
  const [rule, setRule] = useState<HarmonyRule>("auto");
  const [season, setSeason] = useState<Season>(() => getCurrentSeason());
  const [weather, setWeather] = useState<WeatherCondition>(() =>
    getDefaultWeatherForSeason(getCurrentSeason())
  );
  const [styleVibe, setStyleVibe] = useState<StyleVibe>("todos");
  const [occasion, setOccasion] = useState<Occasion>("diario");
  const [styleProfile, setStyleProfile] = useLocalStorage<StyleProfile>(
    "atelier_style_profile_v1",
    DEFAULT_STYLE_PROFILE
  );
  const [dislikedPairs, setDislikedPairs] = useLocalStorage<string[]>(
    "atelier_disliked_pairs_v1",
    []
  );
  const [recentGarmentIds, setRecentGarmentIds] = useState<string[]>([]);
  const [includeOuter, setIncludeOuter] = useState(true);
  const [includeCap, setIncludeCap] = useState(true);
  const [includeBag, setIncludeBag] = useState(true);
  const [includeOtherAcc, setIncludeOtherAcc] = useState(true);
  const [locked, setLocked] = useState<LockedSlots>({});
  const [outfit, setOutfit] = useState<GeneratedOutfit | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const [studioAnchorId, setStudioAnchorId] = useState<string>(
    wardrobe[0]?.id ?? ""
  );

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingGarment, setEditingGarment] = useState<Garment | null>(null);

  const [lightboxGarment, setLightboxGarment] = useState<Garment | null>(null);
  const [lookbookOpen, setLookbookOpen] = useState(false);
  const [savedSheetOpen, setSavedSheetOpen] = useState(false);
  const [confirmDeleteSavedId, setConfirmDeleteSavedId] = useState<string | null>(null);

  const regenerate = useCallback(
    (overrides?: {
      wardrobe?: Garment[];
      designerId?: DesignerHouseId;
      rule?: HarmonyRule;
      season?: Season;
      weather?: WeatherCondition;
      styleVibe?: StyleVibe;
      occasion?: Occasion;
      profile?: StyleProfile;
      dislikedPairs?: string[];
      locked?: LockedSlots;
      includeOuter?: boolean;
      includeCap?: boolean;
      includeBag?: boolean;
      includeOtherAcc?: boolean;
    }) => {
      const next = generateDailyOutfit({
        wardrobe: overrides?.wardrobe ?? wardrobe,
        designerId: overrides?.designerId ?? designerId,
        rule: overrides?.rule ?? rule,
        season: overrides?.season ?? season,
        weather: overrides?.weather ?? weather,
        styleVibe: overrides?.styleVibe ?? styleVibe,
        profile: overrides?.profile ?? styleProfile,
        occasion: overrides?.occasion ?? occasion,
        locked: overrides?.locked ?? locked,
        includeOuter: overrides?.includeOuter ?? includeOuter,
        includeCap: overrides?.includeCap ?? includeCap,
        includeBag: overrides?.includeBag ?? includeBag,
        includeOtherAcc: overrides?.includeOtherAcc ?? includeOtherAcc,
        excludeSignature: outfit ? buildOutfitSignature(outfit.slots) : undefined,
        avoidGarmentIds: recentGarmentIds,
        dislikedPairs: overrides?.dislikedPairs ?? dislikedPairs,
        savedOutfits,
      });
      if (next) {
        const nextRotation = [
          next.slots.bottom?.id,
          next.slots.shoes?.id,
          next.slots.outer?.id,
        ].filter((id): id is string => Boolean(id));
        setRecentGarmentIds((prev) => [...nextRotation, ...prev].slice(0, 6));
      }
      setOutfit(next);
      setJustSaved(false);
    },
    [
      wardrobe,
      designerId,
      rule,
      season,
      weather,
      styleVibe,
      occasion,
      styleProfile,
      dislikedPairs,
      recentGarmentIds,
      savedOutfits,
      locked,
      includeOuter,
      includeCap,
      includeBag,
      includeOtherAcc,
      outfit,
    ]
  );

  useEffect(() => {
    if (!outfit && wardrobe.length >= 2) {
      const initial = generateDailyOutfit({
        wardrobe,
        designerId,
        rule,
        season,
        weather,
        styleVibe,
        profile: styleProfile,
        occasion,
        dislikedPairs,
        savedOutfits,
      });
      setOutfit(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const collectPieces = (slots: GeneratedOutfit["slots"]): Garment[] =>
    [
      slots.outer,
      slots.top,
      slots.bottom,
      slots.dress,
      slots.shoes,
      ...(slots.accessories ?? []),
    ].filter((g): g is Garment => Boolean(g));

  const updateOutfitSlots = (nextSlots: GeneratedOutfit["slots"]) => {
    if (!outfit) return;
    const pieces = collectPieces(nextSlots);
    if (pieces.length === 0) return;
    const score = scoreOutfit(pieces, DESIGNER_MAP[designerId], rule, season, {
      slots: nextSlots,
      weather,
      styleVibe,
      profile: styleProfile,
      occasion,
    });
    setOutfit({ ...outfit, slots: nextSlots, score });
    setJustSaved(false);
  };

  const handleToggleLock = (
    slot: Exclude<keyof GeneratedOutfit["slots"], "accessories">,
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
    slot: Exclude<keyof GeneratedOutfit["slots"], "accessories">,
    garment: Garment
  ) => {
    if (!outfit) return;
    if (slot === "outer" && !includeOuter) {
      setIncludeOuter(true);
    }
    updateOutfitSlots({ ...outfit.slots, [slot]: garment });
  };

  const handleRemoveOuter = () => {
    if (!outfit) return;
    setLocked((prev) => {
      if (!prev.outer) return prev;
      const next = { ...prev };
      delete next.outer;
      return next;
    });
    const nextSlots = { ...outfit.slots };
    delete nextSlots.outer;
    updateOutfitSlots(nextSlots);
  };

  const handleToggleIncludeOuter = () => {
    const nextVal = !includeOuter;
    setIncludeOuter(nextVal);
    if (!nextVal) {
      handleRemoveOuter();
      return;
    }
    if (outfit && !outfit.slots.outer) {
      const outers = wardrobe.filter((g) => g.category === "abrigos" && !g.inLaundry);
      if (outers.length > 0) {
        const anchor = outfit.slots.top ?? outfit.slots.bottom ?? outfit.slots.dress;
        const designer = DESIGNER_MAP[designerId];
        const bestOuter = anchor
          ? [...outers].sort(
              (a, b) =>
                evaluatePairCompatibility(anchor, b, designer).score -
                evaluatePairCompatibility(anchor, a, designer).score
            )[0]
          : outers[0];
        updateOutfitSlots({ ...outfit.slots, outer: bestOuter });
      }
    }
  };

  const handleToggleAccessoryKind = (kind: AccessoryKind) => {
    const currentVal =
      kind === "cap" ? includeCap : kind === "bag" ? includeBag : includeOtherAcc;
    const nextVal = !currentVal;

    if (kind === "cap") setIncludeCap(nextVal);
    else if (kind === "bag") setIncludeBag(nextVal);
    else setIncludeOtherAcc(nextVal);

    if (!outfit) return;

    if (!nextVal) {
      setLocked((prev) => {
        if (!prev.accessories?.some((a) => getAccessoryKind(a) === kind)) return prev;
        const filtered = prev.accessories.filter((a) => getAccessoryKind(a) !== kind);
        const next = { ...prev };
        if (filtered.length > 0) next.accessories = filtered;
        else delete next.accessories;
        return next;
      });
      const current = outfit.slots.accessories ?? [];
      const remaining = current.filter((a) => getAccessoryKind(a) !== kind);
      updateOutfitSlots({ ...outfit.slots, accessories: remaining });
      return;
    }

    const current = outfit.slots.accessories ?? [];
    if (current.some((a) => getAccessoryKind(a) === kind)) return;

    const candidates = wardrobe.filter(
      (g) => g.category === "accesorios" && !g.inLaundry && getAccessoryKind(g) === kind
    );
    if (candidates.length === 0) return;

    const anchor = outfit.slots.top ?? outfit.slots.bottom ?? outfit.slots.dress;
    const designer = DESIGNER_MAP[designerId];
    const best = anchor
      ? [...candidates].sort(
          (a, b) =>
            evaluatePairCompatibility(anchor, b, designer).score -
            evaluatePairCompatibility(anchor, a, designer).score
        )[0]
      : candidates[0];

    updateOutfitSlots({ ...outfit.slots, accessories: [...current, best] });
  };

  const handleAddAccessory = (garment: Garment) => {
    if (!outfit) return;
    const current = outfit.slots.accessories ?? [];
    if (current.some((a) => a.id === garment.id)) return;
    updateOutfitSlots({ ...outfit.slots, accessories: [...current, garment] });
  };

  const handleRemoveAccessory = (garmentId: string) => {
    if (!outfit) return;
    setLocked((prev) => {
      if (!prev.accessories?.some((a) => a.id === garmentId)) return prev;
      const filtered = prev.accessories.filter((a) => a.id !== garmentId);
      const next = { ...prev };
      if (filtered.length > 0) {
        next.accessories = filtered;
      } else {
        delete next.accessories;
      }
      return next;
    });
    const current = outfit.slots.accessories ?? [];
    updateOutfitSlots({
      ...outfit.slots,
      accessories: current.filter((a) => a.id !== garmentId),
    });
  };

  const handleSwapAccessory = (oldId: string, newGarment: Garment) => {
    if (!outfit) return;
    const current = outfit.slots.accessories ?? [];
    const nextAccs = current.map((a) => (a.id === oldId ? newGarment : a));
    setLocked((prev) => {
      if (!prev.accessories?.some((a) => a.id === oldId)) return prev;
      return {
        ...prev,
        accessories: prev.accessories.map((a) => (a.id === oldId ? newGarment : a)),
      };
    });
    updateOutfitSlots({ ...outfit.slots, accessories: nextAccs });
  };

  const handleToggleLockAccessory = (garment: Garment) => {
    setLocked((prev) => {
      const current = prev.accessories ?? [];
      const exists = current.some((a) => a.id === garment.id);
      const nextList = exists
        ? current.filter((a) => a.id !== garment.id)
        : [...current, garment];
      const next = { ...prev };
      if (nextList.length > 0) {
        next.accessories = nextList;
      } else {
        delete next.accessories;
      }
      return next;
    });
  };

  const handleSaveOutfit = () => {
    if (!outfit) return;
    const pieces = collectPieces(outfit.slots);

    const colors: SavedOutfit["colors"] = [
      {
        hex: outfit.score.rule603010.dominant.colorHex,
        name: outfit.score.rule603010.dominant.colorName,
        pct: 60,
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
    const outer = items.find((g) => g.category === "abrigos");
    const top = items.find((g) => g.category === "tops");
    const bottom = items.find((g) => g.category === "inferiores");
    const dress = items.find((g) => g.category === "vestidos");
    const accessories = items.filter((g) => g.category === "accesorios");

    if (shoes) slots.shoes = shoes;
    if (outer) slots.outer = outer;
    if (top) slots.top = top;
    if (bottom) slots.bottom = bottom;
    if (dress) slots.dress = dress;
    if (accessories.length > 0) slots.accessories = accessories;

    const validDesigner = DESIGNER_MAP[saved.designerId] ? saved.designerId : "libre";
    const score = scoreOutfit(items, DESIGNER_MAP[validDesigner], rule, season, {
      slots,
      weather,
      styleVibe,
      profile: styleProfile,
      occasion,
    });
    setDesignerId(validDesigner);
    setOutfit({
      id: saved.id,
      date: saved.savedAt,
      designerId: validDesigner,
      ruleRequested: rule,
      season,
      weather,
      styleVibe,
      occasion,
      slots,
      score,
    });
    setActiveTab("daily");
    setSavedSheetOpen(false);
  };

  const handleSaveGarment = (garment: Garment) => {
    setWardrobe((prev) => {
      const exists = prev.some((g) => g.id === garment.id);
      if (exists) return prev.map((g) => (g.id === garment.id ? garment : g));
      return [garment, ...prev];
    });
  };

  const handleDeleteGarment = (id: string) => {
    setWardrobe((prev) => prev.filter((g) => g.id !== id));
    setLocked((prev) => {
      const next = { ...prev };
      if (next.outer?.id === id) delete next.outer;
      if (next.top?.id === id) delete next.top;
      if (next.bottom?.id === id) delete next.bottom;
      if (next.dress?.id === id) delete next.dress;
      if (next.shoes?.id === id) delete next.shoes;
      if (next.accessories) {
        const filtered = next.accessories.filter((a) => a.id !== id);
        if (filtered.length > 0) next.accessories = filtered;
        else delete next.accessories;
      }
      return next;
    });
  };

  const handleToggleLaundry = (id: string) => {
    setWardrobe((prev) =>
      prev.map((g) => (g.id === id ? { ...g, inLaundry: !g.inLaundry } : g))
    );
  };

  const handleBuildOutfitWithPair = (anchor: Garment, companion: Garment) => {
    const nextLocked: LockedSlots = {};
    const addLocked = (g: Garment) => {
      if (g.category === "abrigos") nextLocked.outer = g;
      else if (g.category === "tops") nextLocked.top = g;
      else if (g.category === "inferiores") nextLocked.bottom = g;
      else if (g.category === "vestidos") nextLocked.dress = g;
      else if (g.category === "calzado") nextLocked.shoes = g;
      else if (g.category === "accesorios") {
        nextLocked.accessories = [...(nextLocked.accessories ?? []), g];
      }
    };
    addLocked(anchor);
    addLocked(companion);
    setLocked(nextLocked);
    regenerate({ locked: nextLocked });
    setActiveTab("daily");
    setSavedSheetOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBuildOutfitWithGarment = (garment: Garment) => {
    const nextLocked: LockedSlots = {};
    if (garment.category === "abrigos") nextLocked.outer = garment;
    else if (garment.category === "tops") nextLocked.top = garment;
    else if (garment.category === "inferiores") nextLocked.bottom = garment;
    else if (garment.category === "vestidos") nextLocked.dress = garment;
    else if (garment.category === "calzado") nextLocked.shoes = garment;
    else if (garment.category === "accesorios") {
      nextLocked.accessories = [garment];
    }
    setLocked(nextLocked);
    regenerate({ locked: nextLocked });
    setActiveTab("daily");
    setSavedSheetOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDislikeOutfit = () => {
    if (!outfit) return;
    const newPairs = extractMainOutfitPairs(outfit.slots);
    const merged = Array.from(new Set([...dislikedPairs, ...newPairs])).slice(-120);
    setDislikedPairs(merged);
    regenerate({ dislikedPairs: merged });
  };

  const handleApplyDesigner = (id: DesignerHouseId) => {
    setDesignerId(id);
    setLocked({});
    regenerate({ designerId: id, locked: {} });
    setActiveTab("daily");
    setSavedSheetOpen(false);
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen text-foreground">
        {/* Clean Studio Header (non-fixed) */}
        <header className="border-b border-border bg-white">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setActiveTab("daily")}
              className="flex items-center gap-2 text-left cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#204ce5]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-primary font-display text-sm font-bold text-white">
                A
              </span>
              <span className="font-display text-base font-bold tracking-[0.06em] text-foreground sm:text-lg">
                ATELIER
              </span>
              <Badge variant="accent" className="hidden md:inline-flex text-[10px]">
                CLOSET
              </Badge>
            </button>

            {/* Desktop Integrated Nav */}
            <nav
              aria-label="Navegación principal"
              className="hidden md:flex items-center gap-1 rounded-full border border-border bg-[#f7f6f2] p-1"
            >
              {(
                [
                  { id: "daily", label: "Outfit", icon: Sparkles },
                  { id: "wardrobe", label: `Armario (${wardrobe.length})`, icon: Shirt },
                  { id: "color", label: "Combinar", icon: Palette },
                  { id: "designers", label: "Estilos", icon: BookOpen },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#204ce5] ${
                      active
                        ? "bg-[#204ce5] text-white shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </nav>

            <Sheet
              open={savedSheetOpen}
              onOpenChange={(open) => {
                setSavedSheetOpen(open);
                if (!open) setConfirmDeleteSavedId(null);
              }}
            >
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
                  <SheetTitle className="font-display font-bold">
                    Outfits guardados
                  </SheetTitle>
                  <SheetDescription>
                    Tus combinaciones favoritas listas para repetir.
                  </SheetDescription>
                </SheetHeader>

                <div className="mt-5 space-y-3">
                  {savedOutfits.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      Aún no has guardado ningún outfit.
                    </p>
                  ) : (
                    savedOutfits.map((saved) => (
                      <Card key={saved.id} className="p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-foreground">
                              {saved.label}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {DESIGNER_MAP[saved.designerId]?.name ?? "Street Balance"} ·{" "}
                              {saved.harmonyLabel}
                            </p>
                          </div>
                          <Badge variant="accent">{saved.score}</Badge>
                        </div>

                        <div className="flex h-4 w-full overflow-hidden rounded-full border border-black/10">
                          {saved.colors.map((c) => (
                            <div
                              key={`${saved.id}-${c.name}`}
                              style={{ width: `${c.pct}%`, backgroundColor: c.hex }}
                            />
                          ))}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleLoadSavedOutfit(saved)}
                          >
                            Ver look
                          </Button>
                          {confirmDeleteSavedId === saved.id ? (
                            <div className="flex items-center gap-1">
                              <Button
                                variant="destructive"
                                size="sm"
                                className="h-8 px-2.5 text-xs"
                                onClick={() => {
                                  setSavedOutfits((prev) =>
                                    prev.filter((o) => o.id !== saved.id)
                                  );
                                  setConfirmDeleteSavedId(null);
                                }}
                              >
                                Eliminar
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2 text-xs"
                                onClick={() => setConfirmDeleteSavedId(null)}
                              >
                                No
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setConfirmDeleteSavedId(saved.id)}
                              aria-label="Eliminar outfit"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-7xl px-4 py-5 pb-24 sm:px-6 sm:py-6 md:pb-10 lg:px-8">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AppTab)}>

            <TabsContent value="daily">
              <DailyOutfitView
                wardrobe={wardrobe}
                outfit={outfit}
                designerId={designerId}
                rule={rule}
                season={season}
                weather={weather}
                styleVibe={styleVibe}
                occasion={occasion}
                styleProfile={styleProfile}
                includeOuter={includeOuter}
                includeCap={includeCap}
                includeBag={includeBag}
                includeOtherAcc={includeOtherAcc}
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
                  const nextWeather = getDefaultWeatherForSeason(s);
                  setWeather(nextWeather);
                  regenerate({ season: s, weather: nextWeather });
                }}
                onWeatherChange={(w) => {
                  setWeather(w);
                  regenerate({ weather: w });
                }}
                onStyleVibeChange={(v) => {
                  setStyleVibe(v);
                  regenerate({ styleVibe: v });
                }}
                onOccasionChange={(o) => {
                  setOccasion(o);
                  regenerate({ occasion: o });
                }}
                onStyleProfileChange={(p) => {
                  setStyleProfile(p);
                  regenerate({ profile: p });
                }}
                onToggleIncludeOuter={handleToggleIncludeOuter}
                onToggleAccessoryKind={handleToggleAccessoryKind}
                onGenerate={() => regenerate()}
                onDislikeOutfit={handleDislikeOutfit}
                onToggleLock={handleToggleLock}
                onSwapSlot={handleSwapSlot}
                onRemoveOuter={handleRemoveOuter}
                onAddAccessory={handleAddAccessory}
                onRemoveAccessory={handleRemoveAccessory}
                onSwapAccessory={handleSwapAccessory}
                onToggleLockAccessory={handleToggleLockAccessory}
                onClearLocks={() => setLocked({})}
                onSaveOutfit={handleSaveOutfit}
                onInspectGarment={(g) => setLightboxGarment(g)}
                onExpandLookbook={() => setLookbookOpen(true)}
                justSaved={justSaved}
              />
            </TabsContent>

            <TabsContent value="wardrobe">
              <Suspense fallback={null}>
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
                  onBuildOutfitWithGarment={handleBuildOutfitWithGarment}
                  onInspectGarment={(g) => setLightboxGarment(g)}
                />
              </Suspense>
            </TabsContent>

            <TabsContent value="color">
              <Suspense fallback={null}>
                <ColorStudioView
                  wardrobe={wardrobe}
                  anchorId={studioAnchorId}
                  designerId={designerId}
                  onSelectAnchor={setStudioAnchorId}
                  onBuildOutfitWithPair={handleBuildOutfitWithPair}
                  onInspectGarment={(g) => setLightboxGarment(g)}
                />
              </Suspense>
            </TabsContent>

            <TabsContent value="designers">
              <Suspense fallback={null}>
                <DesignersGuideView
                  activeDesignerId={designerId}
                  onApplyDesigner={handleApplyDesigner}
                />
              </Suspense>
            </TabsContent>
          </Tabs>
        </main>

        {/* Global Lightbox & Outfit Lookbook Modals */}
        <GarmentLightbox
          garment={lightboxGarment}
          open={Boolean(lightboxGarment)}
          onOpenChange={(open) => !open && setLightboxGarment(null)}
          onCombineFrom={(id) => {
            setStudioAnchorId(id);
            setActiveTab("color");
          }}
        />

        <OutfitLookbookModal
          outfit={outfit}
          open={lookbookOpen}
          onOpenChange={setLookbookOpen}
          onInspectGarment={(g) => setLightboxGarment(g)}
        />

        <Suspense fallback={null}>
          <GarmentFormSheet
            open={sheetOpen}
            onOpenChange={setSheetOpen}
            initialGarment={editingGarment}
            onSave={handleSaveGarment}
          />
        </Suspense>
        {/* Mobile Fixed Bottom Navigation (Thumb-Zone) */}
        <nav
          aria-label="Navegación móvil"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 backdrop-blur-md md:hidden"
        >
          <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
            {(
              [
                { id: "daily", label: "Outfit", icon: Sparkles },
                { id: "wardrobe", label: "Armario", icon: Shirt },
                { id: "color", label: "Combinar", icon: Palette },
                { id: "designers", label: "Estilos", icon: BookOpen },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#204ce5]/10 text-[#204ce5]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </TooltipProvider>
  );
}
