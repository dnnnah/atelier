# Atelier Closet

Aplicación web de gestión de armario personal y generación de outfits diarios con análisis de armonía cromática. Permite organizar prendas reales por categorías, combinar looks completos bajo reglas de color y estilos de diseño streetwear, y personalizar capas y accesorios de forma interactiva.

## Características principales

- **Outfit del Día**: Generación automática de combinaciones completas (capa, top o vestido, inferior, calzado y accesorios) con puntuación de armonía de color y nota de estilismo.
- **Controles de piezas opcionales**: Botones para activar o desactivar de forma independiente la prenda de capa (`Con capa` / `Sin capa`), gorras y paliacates (`Con gorra / paliacate` / `Sin gorra / paliacate`), bolsas (`Con bolsa` / `Sin bolsa`) y otros accesorios.
- **Gestión de accesorios y cambios en vivo**: Posibilidad de fijar prendas con candado, intercambiar cualquier pieza por compatibilidad cromática, agregar múltiples accesorios desde un selector con filtros o quitar piezas individuales.
- **Tablero Lookbook y Lightbox**: Vista plana de todo el outfit de pies a cabeza con barra proporcional 60-30-10 y vista ampliada de cada prenda (incluyendo vista frontal y trasera cuando está disponible).
- **Armario digital**: Catálogo agrupado por tipo real de prenda (playeras, camisas, suéteres y sudaderas, sobrecamisas, chamarras y chalecos, pantalones, pants, shorts y jorts, calzado, gorras y paliacates, bolsas), con soporte para agregar, editar, eliminar y marcar prendas en lavandería.
- **Estudio de Color**: Explorador de compatibilidad cromática a partir de una prenda ancla para construir combinaciones personalizadas.
- **Guía de Estilos**: Perfiles curados de casas y corrientes streetwear que ajustan las paletas, materiales y reglas de armonía del generador.
- **Outfits guardados**: Persistencia local en el navegador (`localStorage`) para guardar y recargar combinaciones favoritas.

## Tecnologías

- React 19 + TypeScript
- Vite 6
- Tailwind CSS v4
- Radix UI (`Dialog`, `Select`, `Tabs`, `Tooltip`, `Separator`, `Label`)
- Lucide React

## Estructura del proyecto

```text
src/
├── components/
│   ├── ui/                      # Primitivos de interfaz (Button, Card, Dialog, Select, etc.)
│   ├── color-studio-view.tsx    # Estudio de compatibilidad de color
│   ├── daily-outfit-view.tsx    # Vista principal del outfit del día y controles
│   ├── designers-guide-view.tsx # Guía de estilos y paletas
│   ├── garment-form-sheet.tsx   # Formulario para crear o editar prendas
│   ├── garment-lightbox.tsx     # Visor ampliado de prendas
│   ├── garment-visual.tsx       # Renderizado de fotos o siluetas SVG
│   ├── outfit-lookbook-modal.tsx# Tablero lookbook y modal ampliado
│   └── wardrobe-view.tsx        # Vista del armario agrupado
├── data/
│   ├── color-presets.ts         # Preajustes de colores
│   ├── designers.ts             # Definición de estilos y reglas
│   └── starter-wardrobe.ts      # Catálogo inicial de prendas reales
├── hooks/
│   └── use-local-storage.ts     # Persistencia en localStorage
├── lib/
│   ├── closet-groups.ts         # Agrupación de armario y clasificación de accesorios
│   ├── color-engine.ts          # Motor de armonía cromática y puntuación 60-30-10
│   ├── outfit-generator.ts      # Generador de combinaciones diarias
│   └── utils.ts                 # Utilidades de estilos
├── types/
│   └── closet.ts                # Tipos y constantes del dominio
├── App.tsx                      # Estado global y navegación por pestañas
└── main.tsx                     # Punto de entrada
```

## Requisitos e instalación

Se recomienda usar [Bun](https://bun.sh/) o Node.js 20+.

```bash
# Instalar dependencias
bun install

# Iniciar servidor de desarrollo
bun run dev

# Verificar tipos de TypeScript
bun run typecheck

# Compilar para producción
bun run build
```

## Reglas de color implementadas

El motor cromático evalúa cada combinación considerando:

- **Regla 60-30-10**: Distribución proporcional entre color dominante (60%), secundario (30%) y acento (10%).
- **Armonías**: Monocromático/tonal, análogo, complementario y neutro + acento.
- **Temperatura**: Coherencia entre tonos cálidos, fríos y neutros según la flexibilidad del estilo seleccionado.
- **Temporada**: Filtrado y afinidad de prendas por primavera, verano, otoño, invierno o todo el año.
