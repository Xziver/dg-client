import { UseFormRegister } from "react-hook-form";
import type { PatientFormData } from "../schema";
import { AutoResizeTextarea } from "@/shared/components/forms";

interface PersonalStatementSectionProps {
  register: UseFormRegister<PatientFormData>;
}

export function PersonalStatementSection({
  register,
}: PersonalStatementSectionProps) {
  return (
    <section>
      <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
        PERSONAL STATEMENT // 个人自述
      </label>
      <div className="border-2 border-border bg-black p-4">
        <AutoResizeTextarea
          {...register("statement")}
          placeholder="以第一人称描述..."
          minRows={4}
          className="border-border/50 text-foreground"
        />
      </div>
    </section>
  );
}
