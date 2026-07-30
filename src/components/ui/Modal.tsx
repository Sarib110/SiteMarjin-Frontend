import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "lg" | "xl";
}

const sizeClass = {
  md: "max-w-md",
  lg: "max-w-xl",
  xl: "max-w-3xl",
} as const;

export function Modal({ open, title, onClose, children, size = "md" }: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-dark/80 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-10 flex max-h-[min(90vh,52rem)] w-full flex-col overflow-hidden rounded-2xl border border-primary/20 bg-surface shadow-lg shadow-primary/5 transition-all duration-300 animate-in fade-in zoom-in-95",
          sizeClass[size],
        )}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
          <h2 className="m-0 pr-8 text-lg font-semibold tracking-tight text-heading">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-4 cursor-pointer rounded-lg border border-border p-1 text-muted transition-all hover:border-primary/30 hover:bg-page hover:text-heading active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
