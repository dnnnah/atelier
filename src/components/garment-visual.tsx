import { useEffect, useState } from "react";
import { Maximize2, RotateCw } from "lucide-react";
import { isLightColor } from "@/lib/color-engine";
import { cn, getThumbUrl } from "@/lib/utils";
import { Material, SilhouetteKey } from "@/types/closet";

const preloadedUrls = new Set<string>();

interface GarmentVisualProps {
  silhouette: SilhouetteKey;
  colorHex: string;
  material?: Material;
  photoUrl?: string;
  backPhotoUrl?: string;
  alt: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  priority?: "high" | "eager" | "lazy";
  onZoom?: () => void;
}

function getStrokeColor(hex: string): string {
  return isLightColor(hex) ? "rgba(23,22,20,0.52)" : "rgba(255,252,247,0.46)";
}

function getDetailColor(hex: string): string {
  return isLightColor(hex) ? "rgba(23,22,20,0.28)" : "rgba(255,252,247,0.26)";
}

function getSheenOpacity(material?: Material): number {
  if (!material) return 0;
  if (material === "Seda" || material === "Satén") return 0.16;
  if (material === "Cuero") return 0.12;
  return 0.04;
}

function SilhouetteSVG({
  silhouette,
  fill,
  stroke,
  detail,
  material,
}: {
  silhouette: SilhouetteKey;
  fill: string;
  stroke: string;
  detail: string;
  material?: Material;
}) {
  const sw = 1.4;
  const sheen = getSheenOpacity(material);

  switch (silhouette) {
    case "coat":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M42 14 L30 20 L16 58 L28 62 L34 38 L34 106 L86 106 L86 38 L92 62 L104 58 L90 20 L78 14 L60 24 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M42 14 L60 44 L78 14" fill="none" stroke={stroke} strokeWidth={sw} />
          <path d="M60 44 L60 106" fill="none" stroke={detail} strokeWidth={1.1} />
          <path d="M40 66 L52 66 M68 66 L80 66" stroke={detail} strokeWidth={1.2} />
          <circle cx="55" cy="54" r="1.7" fill={stroke} />
          <circle cx="65" cy="54" r="1.7" fill={stroke} />
          <circle cx="55" cy="68" r="1.7" fill={stroke} />
          <circle cx="65" cy="68" r="1.7" fill={stroke} />
          {sheen > 0 && (
            <path d="M36 22 L46 22 L40 102 L34 102 Z" fill="white" opacity={sheen} />
          )}
        </svg>
      );

    case "trench":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M42 14 L29 20 L15 58 L27 62 L34 39 L30 106 L90 106 L86 39 L93 62 L105 58 L91 20 L78 14 L60 26 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M42 14 L60 40 L78 14" fill="none" stroke={stroke} strokeWidth={sw} />
          <path d="M32 58 L88 58 L88 63 L32 63 Z" fill={fill} stroke={stroke} strokeWidth={1.1} />
          <rect x="57" y="57.5" width="6" height="6" rx="1" fill="none" stroke={stroke} strokeWidth={1.1} />
          <path d="M60 40 L60 106" stroke={detail} strokeWidth={1.1} />
          <path d="M34 30 L49 36 M86 30 L71 36" stroke={detail} strokeWidth={1.1} />
        </svg>
      );

    case "blazer":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M42 18 L28 24 L18 68 L30 71 L36 44 L36 96 L84 96 L84 44 L90 71 L102 68 L92 24 L78 18 L60 28 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M42 18 L51 35 L60 58 L69 35 L78 18" fill="none" stroke={stroke} strokeWidth={sw} />
          <path d="M60 58 L60 96" stroke={detail} strokeWidth={1.1} />
          <path d="M42 74 L53 74 M67 74 L78 74" stroke={detail} strokeWidth={1.2} />
          <circle cx="60" cy="64" r="1.9" fill={stroke} />
          <circle cx="60" cy="76" r="1.9" fill={stroke} />
        </svg>
      );

    case "leather-jacket":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M40 20 L26 26 L16 70 L28 73 L35 46 L35 90 L85 90 L85 46 L92 73 L104 70 L94 26 L80 20 L60 26 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M44 21 L65 56 L65 90" fill="none" stroke={stroke} strokeWidth={1.2} />
          <path d="M40 20 L48 40 L60 26 L75 38 L80 20" fill="none" stroke={detail} strokeWidth={1.2} />
          <path d="M35 84 L85 84" stroke={detail} strokeWidth={1.2} />
          {sheen > 0 && (
            <path d="M37 28 L46 28 L43 82 L36 82 Z" fill="white" opacity={sheen} />
          )}
        </svg>
      );

    case "shirt":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M44 18 L28 26 L15 62 L27 67 L35 43 L35 96 L85 96 L85 43 L93 67 L105 62 L92 26 L76 18 L60 27 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M44 18 L52 32 L60 27 L68 32 L76 18" fill="none" stroke={stroke} strokeWidth={1.2} />
          <path d="M60 27 L60 96" stroke={detail} strokeWidth={1.1} />
          {[36, 48, 60, 72, 84].map((y) => (
            <circle key={y} cx="60" cy={y} r="1.4" fill={stroke} />
          ))}
        </svg>
      );

    case "sweater":
    case "cardigan":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M44 20 L27 28 L16 70 L28 74 L35 45 L35 94 L85 94 L85 45 L92 74 L104 70 L93 28 L76 20 Q60 32 44 20 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M35 88 L85 88" stroke={detail} strokeWidth={1.5} strokeDasharray="3 2" />
          <path d="M44 22 Q60 34 76 22" fill="none" stroke={detail} strokeWidth={1.4} />
          {silhouette === "cardigan" && (
            <>
              <path d="M60 28 L60 94" stroke={stroke} strokeWidth={1.2} />
              {[42, 54, 66, 78].map((y) => (
                <circle key={y} cx="60" cy={y} r="1.6" fill={stroke} />
              ))}
            </>
          )}
        </svg>
      );

    case "tshirt":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M44 22 L20 34 L28 52 L37 46 L37 94 L83 94 L83 46 L92 52 L100 34 L76 22 Q60 35 44 22 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M45 24 Q60 37 75 24" fill="none" stroke={detail} strokeWidth={1.2} />
        </svg>
      );

    case "blouse":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M46 20 L28 28 L18 64 L31 68 L36 44 L33 92 Q60 98 87 92 L84 44 L89 68 L102 64 L92 28 L74 20 Q60 30 46 20 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M60 26 L60 48" stroke={stroke} strokeWidth={1.2} />
          <path d="M52 28 L68 28" stroke={detail} strokeWidth={1} />
          {sheen > 0 && (
            <path d="M40 34 Q50 56 46 88 L38 88 Z" fill="white" opacity={sheen} />
          )}
        </svg>
      );

    case "trouser":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M36 16 L84 16 L88 106 L64 106 L60 44 L56 106 L32 106 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M36 24 L84 24" stroke={detail} strokeWidth={1.2} />
          <path d="M48 24 L44 104 M72 24 L76 104" stroke={detail} strokeWidth={1} opacity={0.75} />
          <path d="M60 16 L60 36" stroke={detail} strokeWidth={1.1} />
        </svg>
      );

    case "jeans":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M37 16 L83 16 L85 106 L65 106 L60 44 L55 106 L35 106 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M37 24 L83 24" stroke={detail} strokeWidth={1.2} />
          <path d="M38 35 Q46 35 49 24 M82 35 Q74 35 71 24" fill="none" stroke={detail} strokeWidth={1.1} />
          <path d="M60 16 L60 40" stroke={detail} strokeWidth={1.1} />
          <circle cx="60" cy="20" r="1.5" fill={stroke} />
        </svg>
      );

    case "skirt":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M42 20 L78 20 L92 102 L28 102 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M41 28 L79 28" stroke={detail} strokeWidth={1.2} />
          {[49, 56, 64, 71].map((x, idx) => (
            <path
              key={x}
              d={`M${x} 28 L${36 + idx * 16} 102`}
              stroke={detail}
              strokeWidth={1}
              opacity={0.7}
            />
          ))}
        </svg>
      );

    case "shorts":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M34 26 L86 26 L90 78 L63 78 L60 52 L57 78 L30 78 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M34 34 L86 34" stroke={detail} strokeWidth={1.2} />
        </svg>
      );

    case "dress":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M45 14 L51 32 L60 36 L69 32 L75 14 L80 18 L76 46 L94 106 L26 106 L44 46 L40 18 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M44 48 Q60 52 76 48" fill="none" stroke={detail} strokeWidth={1.1} />
          {sheen > 0 && (
            <path d="M48 52 L56 52 L44 104 L34 104 Z" fill="white" opacity={sheen} />
          )}
        </svg>
      );

    case "jumpsuit":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M44 14 L76 14 L80 48 L86 108 L64 108 L60 66 L56 108 L34 108 L40 48 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M40 48 L80 48" stroke={detail} strokeWidth={1.4} />
        </svg>
      );

    case "loafer":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M18 74 L24 52 L44 50 L62 62 L98 66 Q106 68 104 78 L98 84 L20 84 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M20 79 L102 79" stroke={detail} strokeWidth={1.2} />
          <path d="M52 58 L70 61" stroke={detail} strokeWidth={2.2} strokeLinecap="round" />
        </svg>
      );

    case "boot":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M36 24 L68 24 L68 62 L98 72 Q105 76 102 88 L32 88 L32 76 L36 60 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M32 82 L103 82" stroke={detail} strokeWidth={1.2} />
          <path d="M54 32 L54 58" stroke={detail} strokeWidth={1.2} strokeDasharray="2 2" />
        </svg>
      );

    case "sneaker":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M16 74 L22 54 L42 54 L66 64 L96 68 Q106 70 104 82 L16 82 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M16 76 L104 76" stroke={stroke} strokeWidth={1.2} fill="none" />
          <path d="M52 60 L66 66" stroke={detail} strokeWidth={1.4} />
        </svg>
      );

    case "heel":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M22 46 L34 46 L42 66 L76 74 L100 78 L98 84 L58 84 L38 68 L34 92 L28 92 L28 66 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </svg>
      );

    case "cap":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M28 66 C28 38 45 28 60 28 C78 28 92 42 92 66 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M26 66 Q60 60 96 66 Q106 72 96 77 Q66 72 26 70 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M58 28 L58 62" stroke={detail} strokeWidth={1.1} />
          <circle cx="58" cy="27" r="2.2" fill={stroke} />
        </svg>
      );

    case "bag":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M42 46 L42 32 Q60 16 78 32 L78 46"
            fill="none"
            stroke={stroke}
            strokeWidth={2}
          />
          <path
            d="M28 46 L92 46 L98 92 Q98 98 91 98 L29 98 Q22 98 22 92 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M26 60 Q60 68 94 60" fill="none" stroke={detail} strokeWidth={1.2} />
          <rect x="55" y="61" width="10" height="6" rx="1.5" fill="none" stroke={stroke} strokeWidth={1.2} />
        </svg>
      );

    case "scarf":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <path
            d="M28 32 Q60 18 92 32 Q96 44 82 52 L38 52 Q24 44 28 32 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d="M44 50 L36 100 L54 100 L58 52"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d="M68 50 L74 96 L92 92 L82 48"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
        </svg>
      );

    case "belt":
      return (
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <rect
            x="16"
            y="50"
            width="88"
            height="18"
            rx="4"
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x="24"
            y="46"
            width="18"
            height="26"
            rx="3"
            fill="none"
            stroke={stroke}
            strokeWidth={2}
          />
          {[76, 84, 92].map((x) => (
            <circle key={x} cx={x} cy="59" r="1.4" fill={detail} />
          ))}
        </svg>
      );
  }
}

export function GarmentVisual({
  silhouette,
  colorHex,
  material,
  photoUrl,
  backPhotoUrl,
  alt,
  className,
  size = "md",
  priority = "lazy",
  onZoom,
}: GarmentVisualProps) {
  const [pinnedBack, setPinnedBack] = useState(false);
  const [hoverFlip, setHoverFlip] = useState(false);
  const [backRequested, setBackRequested] = useState(false);

  useEffect(() => {
    setPinnedBack(false);
    setHoverFlip(false);
    setBackRequested(false);
  }, [photoUrl, backPhotoUrl]);

  const showBack = backPhotoUrl ? (pinnedBack ? !hoverFlip : hoverFlip) : false;

  const preloadBack = () => {
    setBackRequested(true);
    const thumbBack = getThumbUrl(backPhotoUrl);
    if (thumbBack && !preloadedUrls.has(thumbBack)) {
      preloadedUrls.add(thumbBack);
      const img = new Image();
      img.src = thumbBack;
    }
  };

  const sizeClass =
    size === "sm"
      ? "h-14 w-14"
      : size === "lg"
        ? "h-44 w-full"
        : "h-28 w-full";

  const frontPhoto = getThumbUrl(photoUrl);
  const backThumb = backPhotoUrl ? getThumbUrl(backPhotoUrl) : undefined;

  if (frontPhoto) {
    const renderImg = (src: string, isBack: boolean) => (
      <img
        src={src}
        alt={isBack ? `${alt} (espalda)` : alt}
        loading={priority === "lazy" ? "lazy" : "eager"}
        fetchPriority={priority === "high" && !isBack ? "high" : undefined}
        decoding="async"
        className="h-full w-full object-contain object-center p-1.5 transition-transform duration-300 group-hover/visual:scale-[1.03]"
      />
    );

    const visualContent =
      backThumb && size !== "sm" ? (
        <div className="relative h-full w-full">
          <div
            className={cn(
              "absolute inset-0 transition-all duration-350 ease-out",
              showBack ? "opacity-0 scale-[0.97]" : "opacity-100 scale-100"
            )}
          >
            {renderImg(frontPhoto, false)}
          </div>
          <div
            className={cn(
              "absolute inset-0 transition-all duration-350 ease-out",
              showBack ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]"
            )}
          >
            {(backRequested || showBack) && renderImg(backThumb, true)}
          </div>
        </div>
      ) : (
        renderImg(frontPhoto, false)
      );

    return (
      <div
        onPointerEnter={() => {
          preloadBack();
          if (backThumb && size !== "sm") setHoverFlip(true);
        }}
        onPointerLeave={() => {
          if (backThumb && size !== "sm") setHoverFlip(false);
        }}
        className={cn(
          "group/visual relative overflow-hidden rounded-lg bg-white border border-border/70",
          onZoom && "transition-colors hover:border-foreground/40",
          sizeClass,
          className
        )}
      >
        {onZoom ? (
          <button
            type="button"
            onClick={onZoom}
            aria-label={`Ampliar ${alt}`}
            className="block h-full w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {visualContent}
            {size !== "sm" && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-foreground opacity-0 shadow-xs transition-opacity group-hover/visual:opacity-100"
              >
                <Maximize2 className="h-3 w-3" />
              </span>
            )}
          </button>
        ) : (
          visualContent
        )}
        {backPhotoUrl && size !== "sm" && (
          <button
            type="button"
            onTouchStart={preloadBack}
            onClick={() => setPinnedBack((prev) => !prev)}
            title={showBack ? "Ver frente" : "Ver espalda"}
            className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 rounded-full border border-border/80 bg-white/95 px-2.5 py-1 text-[10px] font-medium text-foreground shadow-xs transition-colors hover:bg-primary hover:text-primary-foreground active:scale-95 cursor-pointer"
          >
            <RotateCw className={cn("h-2.5 w-2.5 transition-transform duration-300", showBack && "rotate-180")} />
            {showBack ? "Espalda" : "Frente"}
          </button>
        )}
      </div>
    );
  }

  const stroke = getStrokeColor(colorHex);
  const detail = getDetailColor(colorHex);

  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-md bg-[#F3EFE8] border border-border/60 p-2.5",
        sizeClass,
        className
      )}
      aria-label={alt}
    >
      <SilhouetteSVG
        silhouette={silhouette}
        fill={colorHex}
        stroke={stroke}
        detail={detail}
        material={material}
      />
    </div>
  );
}
