import { useState, type ButtonHTMLAttributes } from "react";
import { Loader2, ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: LucideIcon;
}

const variantClasses: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:shadow-glow hover:-translate-y-0.5 border border-primary font-medium",
  secondary: "bg-surface text-heading hover:bg-border/30 border border-transparent font-medium",
  danger: "btn-slide-fill-danger",
  ghost: "text-body hover:text-heading hover:bg-page/40 font-medium",
};

export function Button({
  children,
  variant = "primary",
  loading = false,
  fullWidth = false,
  icon: IconComponent = ChevronRight,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  const isDisabled = disabled || loading;
  const ActiveIcon = loading ? Loader2 : IconComponent;
  const baseStyle =
    "inline-flex items-center justify-center font-medium transition-all duration-300 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 rounded-lg";
  const sizeClass = "px-4 py-2 text-sm";

  if (variant === "primary") {
    // Dynamic size calculation based on content string
    const textStr = typeof children === "string" ? children : "";
    const textLength = textStr.length || 10;
    const height = 40;
    const calculatedWidth = Math.max(100, textLength * 8.2 + 64);
    const widthStyle = fullWidth ? "100%" : `${calculatedWidth}px`;
    const bubbleSize = height;
    
    const showHover = isHovered && !isDisabled;

    return (
      <button
        disabled={isDisabled}
        className={cn(
          "goobutton-wrapper select-none shrink-0",
          isDisabled && "opacity-80 cursor-not-allowed",
          fullWidth && "w-full",
          className
        )}
        style={{
          width: widthStyle,
          height: `${height}px`,
          transform: showHover ? "translateX(-8px)" : "translateX(0)",
          border: "none",
          background: "none",
          padding: 0,
          textAlign: "inherit",
          font: "inherit",
          transition: "all 0.3s ease",
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        {...props}
      >
        <div
          className="goobutton"
          style={{
            width: "100%",
            height: `${height}px`,
            borderRadius: `${height / 2}px`,
          }}
        >
          <div className="gootext text-sm font-semibold flex items-center justify-center gap-2">
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-on-primary shrink-0" />}
            <ActiveIcon className={cn("h-4 w-4", loading ? "hidden" : "inline-block")} strokeWidth={2.5} />
            <span>{children}</span>
          </div>

          <div className="goocontainer" style={{ borderRadius: `${height / 2}px` }}>
            <div
              className="blob"
              style={{
                top: 0,
                left: 0,
                width: "100%",
                height: `${height}px`,
                borderRadius: `${height / 2}px`,
                backgroundColor: "var(--primary)",
              }}
            />
            <div
              className="blob below"
              style={{
                top: 0,
                right: 0,
                width: `${bubbleSize}px`,
                height: `${bubbleSize}px`,
                borderRadius: "50%",
                backgroundColor: "var(--primary)",
                transform: showHover ? "scale(1) translateX(28px)" : "scale(1) translateX(0)",
                transition: "all 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <div
                className="blobcontent"
                style={{
                  opacity: showHover ? 1 : 0,
                  transition: "opacity 0.25s var(--ease-out)",
                  transitionDelay: showHover ? "0.12s" : "0s",
                }}
              >
                <ActiveIcon className={cn("h-3.5 w-3.5 text-on-primary", loading && "animate-spin")} strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </div>
      </button>
    );
  }

  // Handle danger differently to support btn-slide-fill-danger
  if (variant === "danger") {
    return (
      <button
        className={cn(
          "btn-slide-fill btn-slide-fill-danger inline-flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer",
          fullWidth && "w-full",
          className
        )}
        disabled={isDisabled}
        {...props}
      >
        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5 inline" />}
        {children}
      </button>
    );
  }

  return (
    <button
      className={cn(baseStyle, sizeClass, variantClasses[variant], fullWidth && "w-full", className)}
      disabled={isDisabled}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5 inline" />}
      {!loading && IconComponent !== ChevronRight && <IconComponent className="mr-1.5 h-4 w-4 inline" />}
      {children}
    </button>
  );
}
