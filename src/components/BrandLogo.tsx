import { cn } from "../lib/utils";

interface SiteMarginLogoProps {
  className?: string;
}

/**
 * Official geometric SiteMargin brand mark:
 * Interlocked structural frame with an ascending margin step — symbolizing
 * precision project cost control and protected margin.
 */
export function SiteMarginLogo({ className }: SiteMarginLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-6 w-6", className)}
      aria-hidden="true"
    >
      {/* Upper structural beam */}
      <path
        d="M6 10.5C6 8.01472 8.01472 6 10.5 6H24.5C25.3284 6 26 6.67157 26 7.5V10.5C26 11.3284 25.3284 12 24.5 12H12V14.5C12 15.3284 11.3284 16 10.5 16H7.5C6.67157 16 6 15.3284 6 14.5V10.5Z"
        fill="currentColor"
      />
      {/* Lower structural beam */}
      <path
        d="M26 21.5C26 23.9853 23.9853 26 21.5 26H7.5C6.67157 26 6 25.3284 6 24.5V21.5C6 20.6716 6.67157 20 7.5 20H20V17.5C20 16.6716 20.6716 16 21.5 16H24.5C25.3284 16 26 16.6716 26 17.5V21.5Z"
        fill="currentColor"
        fillOpacity="0.88"
      />
      {/* Ascending margin accent bar */}
      <rect x="13.5" y="14" width="5" height="4" rx="1.2" fill="#a4e638" />
    </svg>
  );
}
