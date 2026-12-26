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
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="h-2 w-2 rounded-full bg-[#c82d26]" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Guía adaptada a tu armario streetwear
          </span>
        </div>
        <h2 className="font-display text-3xl font-bold tracking-tight text-foreground">
          Estilos y Reglas de Color
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Cambié las casas de alta sastrería por referencias reales que sí
          encajan con tus baggy jeans, jorts, sudaderas gráficas, Travis Mocha,
          Dunk Red, Samba y Timberland.
        </p>
      </div>

      {/* 3 Quick Rules */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <Card className="p-4 space-y-2 border-l-4 border-l-[#204ce5]">
          <div className="flex h-2.5 w-full overflow-hidden rounded-full">
            <div className="w-[60%] bg-[#45474A]" />
            <div className="w-[30%] bg-[#F1ECE1]" />
            <div className="w-[10%] bg-[#C7352F]" />
          </div>
          <h3 className="font-display text-base font-bold">Regla 60 · 30 · 10</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            60% pantalón/capa base, 30% playera o suéter y 10% tenis como toque
            de color (por ejemplo, tus Dunk University Red).
          </p>
        </Card>

        <Card className="p-4 space-y-2 border-l-4 border-l-[#2f5233]">
          <div className="flex gap-1.5">
            <span className="h-2.5 flex-1 rounded-full bg-[#5E4E42]" />
            <span className="h-2.5 flex-1 rounded-full bg-[#65614C]" />
            <span className="h-2.5 flex-1 rounded-full bg-[#A89077]" />
          </div>
          <h3 className="font-display text-base font-bold">Tierra con tierra</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Tus cargos café, jeans balloon, sobrecamisa a cuadros y Travis Mocha
            funcionan juntos porque comparten subtono cálido.
          </p>
        </Card>

        <Card className="p-4 space-y-2 border-l-4 border-l-[#c82d26]">
          <div className="flex gap-1.5">
            <span className="h-2.5 flex-1 rounded-full bg-[#1C1D1F]" />
            <span className="h-2.5 flex-1 rounded-full bg-[#8D8F91]" />
            <span className="h-2.5 flex-1 rounded-full bg-[#F5F6F7]" />
          </div>
          <h3 className="font-display text-base font-bold">Un solo protagonista</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Cuando uses una pieza llamativa (camuflaje, Greatness o Dunk rojos),
            deja las otras dos prendas limpias y neutras.
          </p>
        </Card>
      </div>

      {/* Streetwear Style Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {DESIGNER_HOUSES.filter((h) => h.id !== "libre").map((house) => {
          const isActive = house.id === activeDesignerId;
          return (
            <Card
              key={house.id}
              className={cn(
                "flex flex-col justify-between transition-all",
                isActive && "ring-2 ring-[#204ce5] border-[#204ce5]"
              )}
            >
              <CardContent className="p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-xl font-bold text-foreground">
                        {house.name}
                      </h3>
                      <Badge variant="muted">{house.origin}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {house.creativeFocus}
                    </p>
                  </div>
                  {isActive && (
                    <Badge variant="accent">
                      <Check className="h-3 w-3" />
                      Activo
                    </Badge>
                  )}
                </div>

                {/* Color Palette */}
                <div className="flex h-10 w-full overflow-hidden rounded-lg border border-black/10">
                  {house.palette.map((p, idx) => (
                    <div
                      key={p.name}
                      style={{
                        width: idx === 0 ? "60%" : idx === 1 ? "30%" : "10%",
                        backgroundColor: p.hex,
                      }}
                      title={`${p.role} · ${p.name} (${p.hex})`}
                    />
                  ))}
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {house.philosophy}
                </p>

                <ul className="space-y-1 text-xs text-foreground border-t border-border/70 pt-3">
                  {house.stylingRules.slice(0, 2).map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#204ce5]" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={isActive ? "secondary" : "default"}
                  size="sm"
                  className="w-full"
                  onClick={() => onApplyDesigner(house.id)}
                >
                  {isActive
                    ? "Generar outfit con este estilo"
                    : `Usar estilo ${house.name}`}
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
