import { useEffect, useState } from "react";
import { UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CONTRAST_LEVEL_LABELS,
  ContrastLevel,
  HEIGHT_PROFILE_LABELS,
  HeightProfile,
  SKIN_UNDERTONE_LABELS,
  SkinUndertone,
  StyleProfile,
  VISUAL_GOAL_LABELS,
  VisualGoal,
} from "@/types/closet";

interface StyleProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: StyleProfile;
  onSave: (profile: StyleProfile) => void;
}

export function StyleProfileDialog({
  open,
  onOpenChange,
  profile,
  onSave,
}: StyleProfileDialogProps) {
  const [draft, setDraft] = useState<StyleProfile>(profile);

  useEffect(() => {
    if (open) setDraft(profile);
  }, [open, profile]);

  const handleSave = () => {
    onSave({ ...draft, enabled: true });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" />
            Mi perfil de imagen personal
          </DialogTitle>
          <DialogDescription>
            Ajusta tu subtono de piel, contraste y objetivo visual para priorizar colores cerca del rostro y proporciones que te favorezcan.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="profile-undertone" className="text-xs font-medium">
              Subtono de piel
            </Label>
            <Select
              value={draft.undertone}
              onValueChange={(v) => setDraft({ ...draft, undertone: v as SkinUndertone })}
            >
              <SelectTrigger id="profile-undertone" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SKIN_UNDERTONE_LABELS) as SkinUndertone[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {SKIN_UNDERTONE_LABELS[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-contrast" className="text-xs font-medium">
              Contraste personal (pelo / piel / ojos)
            </Label>
            <Select
              value={draft.contrast}
              onValueChange={(v) => setDraft({ ...draft, contrast: v as ContrastLevel })}
            >
              <SelectTrigger id="profile-contrast" className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(CONTRAST_LEVEL_LABELS) as ContrastLevel[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {CONTRAST_LEVEL_LABELS[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-height" className="text-xs font-medium">
                Estatura
              </Label>
              <Select
                value={draft.height}
                onValueChange={(v) => setDraft({ ...draft, height: v as HeightProfile })}
              >
                <SelectTrigger id="profile-height" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(HEIGHT_PROFILE_LABELS) as HeightProfile[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {HEIGHT_PROFILE_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-goal" className="text-xs font-medium">
                Objetivo visual
              </Label>
              <Select
                value={draft.goal}
                onValueChange={(v) => setDraft({ ...draft, goal: v as VisualGoal })}
              >
                <SelectTrigger id="profile-goal" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(VISUAL_GOAL_LABELS) as VisualGoal[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {VISUAL_GOAL_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" size="sm" onClick={handleSave}>
            Guardar y aplicar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
