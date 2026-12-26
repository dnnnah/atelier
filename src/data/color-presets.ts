import { ColorFamily, Temperature } from "@/types/closet";

export interface ColorPreset {
  name: string;
  hex: string;
  family: ColorFamily;
  temperature: Temperature;
}

/** Paleta de estudio inspirada en las colecciones contemporáneas 2026 */
export const FASHION_COLOR_PRESETS: ColorPreset[] = [
  { name: "Negro tinta", hex: "#1B1B1D", family: "negro", temperature: "neutro" },
  { name: "Carbón", hex: "#383A3E", family: "gris", temperature: "frio" },
  { name: "Gris piedra", hex: "#76797D", family: "gris", temperature: "frio" },
  { name: "Blanco nítido", hex: "#F6F6F3", family: "blanco", temperature: "frio" },
  { name: "Blanco hueso", hex: "#F0EAE0", family: "crema", temperature: "neutro" },
  { name: "Avena", hex: "#D6CEC2", family: "beige", temperature: "calido" },
  { name: "Camel", hex: "#B58D63", family: "beige", temperature: "calido" },
  { name: "Coñac", hex: "#9A5B32", family: "naranja", temperature: "calido" },
  { name: "Espresso", hex: "#3C2A21", family: "marron", temperature: "calido" },
  { name: "Chocolate", hex: "#54382A", family: "marron", temperature: "calido" },
  { name: "Azul marino", hex: "#1E2A40", family: "marino", temperature: "frio" },
  { name: "Índigo", hex: "#2F435A", family: "marino", temperature: "frio" },
  { name: "Azul cielo", hex: "#8EAEC7", family: "azul", temperature: "frio" },
  { name: "Teal transformador", hex: "#2D646B", family: "verde", temperature: "frio" },
  { name: "Verde celadón", hex: "#8FA89B", family: "verde", temperature: "frio" },
  { name: "Verde oliva", hex: "#515A3E", family: "verde", temperature: "calido" },
  { name: "Mantequilla", hex: "#EFE2AB", family: "amarillo", temperature: "calido" },
  { name: "Mostaza retro", hex: "#C59835", family: "amarillo", temperature: "calido" },
  { name: "Terracota", hex: "#A8563B", family: "naranja", temperature: "calido" },
  { name: "Borgoña", hex: "#64212A", family: "rojo", temperature: "calido" },
  { name: "Rojo cereza", hex: "#8F202D", family: "rojo", temperature: "frio" },
  { name: "Rosa empolvado", hex: "#C9A1A1", family: "rosa", temperature: "frio" },
  { name: "Ciruela", hex: "#4E2E42", family: "morado", temperature: "frio" },
];
