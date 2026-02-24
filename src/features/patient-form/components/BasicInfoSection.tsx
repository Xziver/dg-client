import { UseFormRegister, FieldErrors } from "react-hook-form";
import type { PatientFormData } from "../schema";
import { ImageUpload } from "@/shared/components/forms";
import { SkewedLabel } from "@/shared/components/decorative";

interface BasicInfoSectionProps {
  register: UseFormRegister<PatientFormData>;
  errors: FieldErrors<PatientFormData>;
  portraitUrl: string | null | undefined;
  onPortraitChange: (value: string | null) => void;
}

export function BasicInfoSection({
  register,
  errors,
  portraitUrl,
  onPortraitChange,
}: BasicInfoSectionProps) {
  return (
    <section>
      <SkewedLabel>PART 01 — BASIC INFO</SkewedLabel>
      <p className="mt-1 mb-4 font-tech text-xs text-muted-foreground tracking-widest">
        基本信息 // PUBLIC LAYER
      </p>

      <div className="grid gap-6 md:grid-cols-[180px_1fr]">
        {/* Avatar */}
        <div>
          <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-2">
            PORTRAIT // 头像
          </label>
          <ImageUpload
            value={portraitUrl}
            onChange={onPortraitChange}
            className="w-full"
          />
        </div>

        {/* Fields */}
        <div className="grid gap-4">
          {/* Name */}
          <div>
            <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
              SUBJECT NAME // 姓名 *
            </label>
            <input
              {...register("name")}
              className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 font-sc text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
              placeholder="输入姓名..."
            />
            {errors.name && (
              <p className="mt-1 font-tech text-xs text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Gender / Age row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
                GENDER // 性别
              </label>
              <select
                {...register("gender")}
                className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 font-sc text-sm text-foreground focus:border-accent focus:outline-none"
              >
                <option value="">--</option>
                <option value="男">男</option>
                <option value="女">女</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <div>
              <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
                AGE // 年龄
              </label>
              <input
                {...register("age", { valueAsNumber: true })}
                type="number"
                className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 font-sc text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                placeholder="--"
              />
            </div>
          </div>

          {/* Height / Weight row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
                HEIGHT // 身高
              </label>
              <input
                {...register("height")}
                className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 font-sc text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                placeholder="例: 170cm"
              />
            </div>
            <div>
              <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
                WEIGHT // 体重
              </label>
              <input
                {...register("weight")}
                className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 font-sc text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                placeholder="例: 60kg"
              />
            </div>
          </div>

          {/* Identity */}
          <div>
            <label className="block font-tech text-xs uppercase tracking-widest text-muted-foreground mb-1">
              IDENTITY // 原职业
            </label>
            <input
              {...register("identity")}
              className="w-full border-0 border-b-2 border-border bg-transparent px-0 py-2 font-sc text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
              placeholder="输入职业..."
            />
          </div>
        </div>
      </div>
    </section>
  );
}
