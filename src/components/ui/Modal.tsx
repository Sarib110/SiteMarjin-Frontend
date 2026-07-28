import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "lg";
}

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
          "relative bg-surface border border-primary/20 rounded-2xl w-full p-6 shadow-lg shadow-primary/5 transition-all transform scale-100 duration-300 animate-in fade-in zoom-in-95 z-10",
          size === "lg" ? "max-w-xl" : "max-w-md",
        )}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-heading m-0">{title}</h2>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-muted hover:text-heading hover:bg-page p-1 rounded-lg transition-all active:scale-95 cursor-pointer border border-border hover:border-primary/30"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
