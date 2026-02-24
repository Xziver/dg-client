import { GlitchText } from "@/shared/components/decorative";
import { PageContainer, AnimatedPage } from "@/shared/components/layout";

interface PlaceholderPageProps {
  title: string;
  subtitle: string;
  comingSoon?: boolean;
}

export function PlaceholderPage({
  title,
  subtitle,
  comingSoon = false,
}: PlaceholderPageProps) {
  return (
    <AnimatedPage>
      <PageContainer className="flex flex-col items-center justify-center min-h-[60vh]">
        <GlitchText
          text={title}
          as="h1"
          className="text-3xl font-tech tracking-widest"
        />
        <p className="mt-2 font-tech text-muted-foreground text-sm tracking-widest">
          {subtitle}
        </p>
        {comingSoon && (
          <div className="mt-6 border-2 border-dashed border-border px-6 py-3">
            <span className="font-tech text-xs uppercase tracking-widest text-muted-foreground">
              // COMING SOON
            </span>
          </div>
        )}
      </PageContainer>
    </AnimatedPage>
  );
}
