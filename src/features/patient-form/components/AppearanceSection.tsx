import { UseFormRegister } from "react-hook-form";
import type { PatientFormData } from "../schema";
import { AutoResizeTextarea } from "@/shared/components/forms";

interface AppearanceSectionProps {
  register: UseFormRegister<PatientFormData>;
}

export function AppearanceSection({ register }: AppearanceSectionProps) {
  return (
    <section>
      <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
        VISUAL FEATURES // 外观特征
      </label>
      <AutoResizeTextarea
        {...register("appearance")}
        placeholder="描述外观特征..."
        minRows={3}
      />
    </section>
  );
}
