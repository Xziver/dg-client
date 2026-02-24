import { Toaster } from "@/shared/components/ui/sonner";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { GlitchText, ScanlineOverlay } from "@/shared/components/decorative";

export default function App() {
  return (
    <TooltipProvider>
      <div className="relative min-h-screen bg-background text-foreground flex items-center justify-center">
        <ScanlineOverlay />
        <div className="text-center space-y-4">
          <GlitchText
            text="DIGITAL GHOST"
            as="h1"
            className="text-4xl font-tech font-bold tracking-widest"
          />
          <p className="font-tech text-muted-foreground tracking-widest text-sm">
            电子幽灵 // INITIALIZING...
          </p>
        </div>
      </div>
      <Toaster />
    </TooltipProvider>
  );
}
