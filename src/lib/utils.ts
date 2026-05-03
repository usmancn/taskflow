import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
}

export function isOverdue(iso: string): boolean {
  return new Date(iso) < new Date();
}

export const BOARD_COLORS = [
  { name: "Violet", value: "#7c3aed" },
  { name: "Blue", value: "#2563eb" },
  { name: "Teal", value: "#0d9488" },
  { name: "Rose", value: "#e11d48" },
  { name: "Amber", value: "#d97706" },
  { name: "Emerald", value: "#059669" },
];

export const LABEL_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  none: { label: "Etiket yok", color: "text-slate-400", bg: "bg-slate-700" },
  bug: { label: "Hata", color: "text-rose-300", bg: "bg-rose-900/60" },
  feature: { label: "Özellik", color: "text-violet-300", bg: "bg-violet-900/60" },
  improvement: { label: "İyileştirme", color: "text-blue-300", bg: "bg-blue-900/60" },
  urgent: { label: "Acil", color: "text-orange-300", bg: "bg-orange-900/60" },
  design: { label: "Tasarım", color: "text-pink-300", bg: "bg-pink-900/60" },
};
