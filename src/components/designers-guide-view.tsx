import { ArrowUpRight, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DESIGNER_HOUSES } from "@/data/designers";
import { cn } from "@/lib/utils";
import { DesignerHouseId } from "@/types/closet";

interface DesignersGuideViewProps {
  activeDesignerId: DesignerHouseId;
  onApplyDesigner: (id: DesignerHouseId) => void;
}

export function DesignersGuideView({
  activeDesignerId,
  onApplyDesigner,
}: DesignersGuideViewProps) {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Investigación editorial · Tendencias y reglas 2026
        </p>
        <h2 className="font-display mt-1 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          Guía de Diseñadores y Color
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Resumen práctico de las casas contemporáneas que definen el vestir
          actual y cómo nuestro algoritmo traduce sus paletas a tu armario.
        </p>
      </div>

      {/* Foundational Color Principles */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-5 space-y-2">
          <div className="flex h-3 w-full overflow-hidden rounded-full">
            <div className="w-[60%] bg-[#3C2A21]" />
            <div className="w-[30%] bg-[#D8CFC0]" />
            <div className="w-[10%] bg-[#8F202D]" />
          </div>
          <h3 className="font-display text-xl font-medium pt-1">
            Regla 60 · 30 · 10
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            60% color dominante (abrigo, pantalón o vestido), 30% secundario
            (camisa, blazer o punto) y 10% acento (bolso, pañuelo o calzado).
            Evita que el look se sienta caótico.
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex gap-1.5">
            <span className="h-3 flex-1 rounded-full bg-[#B58D63]" />
            <span className="h-3 flex-1 rounded-full bg-[#515A3E]" />
            <span className="h-3 w-1 bg-border rounded-full" />
            <span className="h-3 flex-1 rounded-full bg-[#4F5256]" />
            <span className="h-3 flex-1 rounded-full bg-[#1E2A40]" />
          </div>
          <h3 className="font-display text-xl font-medium pt-1">
            Coherencia de Subtonos
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Los tonos cálidos (camel, espresso, oliva, mantequilla) armonizan
            entre sí; los fríos (carbón, marino, celeste, cereza) también. Solo
            rompe la regla si buscas tensión editorial consciente.
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex gap-1.5">
            <span className="h-3 flex-1 rounded-full bg-[#1B1B1D]" />
            <span className="h-3 flex-1 rounded-full bg-[#2E2E30]" />
            <span className="h-3 flex-1 rounded-full bg-[#4F5256]" />
          </div>
          <h3 className="font-display text-xl font-medium pt-1">
            Contraste de Texturas
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            En outfits monocromáticos o de neutros, la sofisticación nace de
            mezclar acabados opuestos: lana mate con cuero liso, cashmere
            cepillado con seda o algodón popelín.
          </p>
        </Card>
      </div>

      {/* Designer Houses Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {DESIGNER_HOUSES.filter((h) => h.id !== "libre").map((house) => {
          const isActive = house.id === activeDesignerId;
          return (
            <Card
              key={house.id}
              className={cn(
                "flex flex-col justify-between overflow-hidden transition-all",
                isActive && "ring-1 ring-primary border-primary"
              )}
            >
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-2xl font-medium text-foreground">
                        {house.name}
                      </h3>
                      <Badge variant="muted">{house.origin}</Badge>
                    </div>
                    <p className="text-xs font-medium text-muted-foreground mt-0.5">
                      {house.creativeFocus}
                    </p>
                  </div>
                  {isActive && (
                    <Badge variant="default">
                      <Check className="h-3 w-3" />
                      Activa
                    </Badge>
                  )}
                </div>

                {/* Color Palette Bar */}
                <div className="grid grid-cols-3 gap-2">
                  {house.palette.map((p) => (
                    <div key={p.name} className="space-y-1">
                      <div
                        className="h-10 rounded-md border border-black/10"
                        style={{ backgroundColor: p.hex }}
                      />
                      <p className="text-xs font-medium text-foreground leading-tight">
                        {p.name}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {p.role} · {p.hex}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {house.philosophy}
                </p>

                <div className="space-y-1.5 border-t border-border/70 pt-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                    Reglas clave de color
                  </p>
                  <ul className="space-y-1 text-xs text-foreground">
                    {house.colorRules.map((rule) => (
                      <li key={rule} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-foreground" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {house.signatureMaterials.map((m) => (
                    <Badge key={m} variant="outline" className="text-[10px]">
                      {m}
                    </Badge>
                  ))}
                </div>

                <Button
                  variant={isActive ? "secondary" : "default"}
                  size="sm"
                  className="w-full"
                  onClick={() => onApplyDesigner(house.id)}
                >
                  {isActive
                    ? "Generar outfit con esta casa"
                    : `Aplicar estética ${house.name}`}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
