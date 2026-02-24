import { cn } from "@/lib/utils";

interface GlitchTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "h4" | "span" | "div" | "p";
  className?: string;
}

export function GlitchText({
  text,
  as: Component = "span",
  className,
}: GlitchTextProps) {
  return (
    <Component
      className={cn("relative inline-block group cursor-default", className)}
    >
      <span className="relative z-10">{text}</span>
      <span
        className="absolute top-0 left-0 -z-10 w-full h-full text-soul-c opacity-0 group-hover:opacity-70 group-hover:translate-x-[2px] transition-all duration-75 select-none"
        aria-hidden="true"
      >
        {text}
      </span>
      <span
        className="absolute top-0 left-0 -z-10 w-full h-full text-soul-m opacity-0 group-hover:opacity-70 group-hover:-translate-x-[2px] transition-all duration-75 select-none"
        aria-hidden="true"
      >
        {text}
      </span>
    </Component>
  );
}
