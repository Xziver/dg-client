import { z } from "zod";

export const patientFormSchema = z.object({
  name: z
    .string()
    .min(1, "名称不能为空")
    .max(64, "名称最长64个字符"),
  gender: z.string().optional(),
  age: z
    .number()
    .int()
    .min(0, "年龄不能为负数")
    .max(999)
    .optional()
    .or(z.literal("")),
  height: z.string().max(32).optional(),
  weight: z.string().max(32).optional(),
  identity: z.string().max(128).optional(),
  appearance: z.string().optional(),
  statement: z.string().optional(),
  portrait_url: z.string().nullable().optional(),
  soul_color: z.enum(["C", "M", "Y", "K"], {
    required_error: "必须选择灵魂底色",
  }),
  personality_archives: z
    .object({
      C: z.string().optional(),
      M: z.string().optional(),
      Y: z.string().optional(),
      K: z.string().optional(),
    })
    .optional(),
  ideal_projection: z.string().optional(),
});

export type PatientFormData = z.infer<typeof patientFormSchema>;

export const defaultFormValues: PatientFormData = {
  name: "",
  gender: "",
  age: undefined,
  height: "",
  weight: "",
  identity: "",
  appearance: "",
  statement: "",
  portrait_url: null,
  soul_color: "C",
  personality_archives: {
    C: "",
    M: "",
    Y: "",
    K: "",
  },
  ideal_projection: "",
};
