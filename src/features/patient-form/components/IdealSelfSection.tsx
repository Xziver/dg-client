import { UseFormRegister } from "react-hook-form";
import type { PatientFormData } from "../schema";
import { AutoResizeTextarea } from "@/shared/components/forms";

interface IdealSelfSectionProps {
  register: UseFormRegister<PatientFormData>;
}

export function IdealSelfSection({ register }: IdealSelfSectionProps) {
  return (
    <section>
      <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
        IDEAL PROJECTION // 理想投影
      </label>
      <p className="font-sc text-xs text-muted-foreground mb-2">
        以第一人称描述你心目中理想的自己
      </p>
      <AutoResizeTextarea
        {...register("ideal_projection")}
        placeholder="「我理想中的自己是...」"
        minRows={4}
      />
    </section>
  );
}
