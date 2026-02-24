import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { PageContainer, AnimatedPage } from "@/shared/components/layout";
import { GlitchText } from "@/shared/components/decorative";
import { useAuthStore } from "@/features/auth/stores/auth-store";
import { useGameStore } from "@/features/profile/stores/game-store";
import { useCharacterDetail } from "@/features/profile/hooks/use-queries";
import { queryKeys } from "@/features/profile/hooks/use-queries";
import { charactersApi } from "@/lib/api";
import { storage } from "@/lib/storage";
import {
  patientFormSchema,
  defaultFormValues,
  type PatientFormData,
} from "../schema";
import { BasicInfoSection } from "./BasicInfoSection";
import { AppearanceSection } from "./AppearanceSection";
import { PersonalStatementSection } from "./PersonalStatementSection";
import { SoulColorSelector } from "./SoulColorSelector";
import { MemoryArchivesSection } from "./MemoryArchivesSection";
import { IdealSelfSection } from "./IdealSelfSection";
import {
  Save,
  RotateCcw,
  Upload,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

const DRAFT_KEY = "dg-patient-form-draft";

export function PatientFormPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/protected/profile/new" });
  const userId = useAuthStore((s) => s.user?.id);
  const storeGameId = useGameStore((s) => s.activeGameId);
  const gameId = search.gameId ?? storeGameId;
  const patientId = search.patientId;
  const isEditMode = !!patientId;

  const [showSecret, setShowSecret] = useState(false);

  // Load existing patient data if editing
  const { data: existingData } = useCharacterDetail(
    isEditMode ? gameId : null,
    patientId ?? null,
  );

  const form = useForm<PatientFormData>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: defaultFormValues,
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = form;

  // Load draft or existing data
  useEffect(() => {
    if (isEditMode && existingData) {
      const p = existingData.patient;
      reset({
        name: p.name,
        gender: p.gender ?? "",
        age: p.age ?? undefined,
        height: p.height ?? "",
        weight: p.weight ?? "",
        identity: p.identity ?? "",
        appearance: p.appearance ?? "",
        statement: p.statement ?? "",
        portrait_url: p.portrait_url,
        soul_color: p.soul_color as "C" | "M" | "Y" | "K",
        personality_archives: {
          C: p.personality_archives?.C ?? "",
          M: p.personality_archives?.M ?? "",
          Y: p.personality_archives?.Y ?? "",
          K: p.personality_archives?.K ?? "",
        },
        ideal_projection: p.ideal_projection ?? "",
      });
    } else if (!isEditMode) {
      // Try to load draft from localStorage
      const draft = storage.get<PatientFormData>(DRAFT_KEY);
      if (draft) {
        reset(draft);
      }
    }
  }, [isEditMode, existingData, reset]);

  // Auto-save draft to localStorage
  const watchAll = watch();
  useEffect(() => {
    if (!isEditMode && isDirty) {
      storage.set(DRAFT_KEY, watchAll);
    }
  }, [watchAll, isEditMode, isDirty]);

  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: PatientFormData) => {
      if (!gameId || !userId) throw new Error("No game or user context");
      return charactersApi.createPatient(gameId, {
        user_id: userId,
        ...data,
        age: data.age || undefined,
      });
    },
    onSuccess: () => {
      storage.remove(DRAFT_KEY);
      if (gameId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.characters(gameId),
        });
      }
      toast.success("角色创建成功");
      navigate({ to: "/profile" });
    },
    onError: (err) => {
      toast.error(`创建失败: ${err.message}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: PatientFormData) => {
      if (!gameId || !patientId) throw new Error("No context");
      return charactersApi.updatePatient(gameId, patientId, {
        ...data,
        age: data.age || undefined,
      });
    },
    onSuccess: () => {
      if (gameId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.characters(gameId),
        });
        if (patientId) {
          queryClient.invalidateQueries({
            queryKey: queryKeys.characterDetail(gameId, patientId),
          });
        }
      }
      toast.success("角色更新成功");
      navigate({ to: "/profile" });
    },
    onError: (err) => {
      toast.error(`更新失败: ${err.message}`);
    },
  });

  const onSubmit = handleSubmit((data) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  });

  const handleSaveDraft = useCallback(() => {
    const data = form.getValues();
    storage.set(DRAFT_KEY, data);
    toast.success("草稿已保存");
  }, [form]);

  const handleReset = useCallback(() => {
    if (window.confirm("确认重置所有字段？此操作不可撤销。")) {
      reset(defaultFormValues);
      if (!isEditMode) {
        storage.remove(DRAFT_KEY);
      }
      toast.info("表单已重置");
    }
  }, [reset, isEditMode]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSaveDraft();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleSaveDraft]);

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <AnimatedPage>
      <PageContainer>
        {/* Toolbar */}
        <div className="sticky top-14 z-10 -mx-4 mb-6 border-b-2 border-border bg-background/95 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center justify-between max-w-5xl mx-auto">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate({ to: "/profile" })}
                className="flex items-center gap-1 font-tech text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                BACK
              </button>
              <span className="text-border">|</span>
              <span className="font-tech text-xs uppercase tracking-widest text-muted-foreground">
                {isEditMode ? "EDIT MODE" : "CREATE MODE"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!isEditMode && (
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="flex items-center gap-1.5 border border-border px-3 py-1.5 font-tech text-xs uppercase tracking-widest text-muted-foreground transition-all hover:border-foreground hover:text-foreground"
                >
                  <Save className="w-3.5 h-3.5" />
                  SAVE DRAFT
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 border border-border px-3 py-1.5 font-tech text-xs uppercase tracking-widest text-muted-foreground transition-all hover:border-destructive hover:text-destructive"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                RESET
              </button>
              <button
                onClick={onSubmit}
                disabled={isSubmitting || !gameId}
                className="flex items-center gap-1.5 border-2 border-accent bg-accent/10 px-4 py-1.5 font-tech text-xs uppercase tracking-widest text-accent transition-all hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                {isEditMode ? "UPDATE" : "SUBMIT"}
              </button>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <GlitchText
            text={isEditMode ? "EDIT PROFILE" : "MEDICAL APPLICATION"}
            as="h1"
            className="text-2xl font-tech tracking-widest"
          />
          <p className="mt-2 font-tech text-xs text-muted-foreground tracking-widest">
            {isEditMode
              ? "编辑患者档案 // EDIT PATIENT RECORD"
              : "患者信息录入 // NEW PATIENT RECORD"}
          </p>
          {!gameId && (
            <p className="mt-2 font-tech text-xs text-destructive">
              WARNING: 未选择游戏，请先在 PROFILE 页面选择游戏
            </p>
          )}
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-8">
          {/* Public Layer */}
          <BasicInfoSection
            register={register}
            errors={errors}
            portraitUrl={watch("portrait_url")}
            onPortraitChange={(v) => setValue("portrait_url", v)}
          />

          <AppearanceSection register={register} />

          <PersonalStatementSection register={register} />

          {/* Secret Layer Toggle */}
          <div className="border-t-2 border-border pt-4">
            <button
              type="button"
              onClick={() => setShowSecret(!showSecret)}
              className="flex items-center gap-2 font-tech text-xs uppercase tracking-widest text-accent transition-all hover:text-foreground"
            >
              {showSecret ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              {showSecret
                ? "ENCRYPTION OFF — HIDE RESTRICTED AREA"
                : "ACCESS RESTRICTED AREA"}
            </button>
          </div>

          {/* Secret Layer with animation */}
          <AnimatePresence>
            {showSecret && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                className="overflow-hidden"
              >
                <div className="space-y-8">
                  <SoulColorSelector
                    watch={watch}
                    setValue={setValue}
                    error={errors.soul_color?.message}
                  />

                  <MemoryArchivesSection register={register} watch={watch} />

                  <IdealSelfSection register={register} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        {/* Footer */}
        <div className="mt-12 border-t-2 border-border pt-4 pb-8">
          <p className="font-tech text-[10px] text-muted-foreground tracking-widest">
            DIGITAL GHOST // 电子幽灵 — MEDICAL APPLICATION FORM v2.0
          </p>
        </div>
      </PageContainer>
    </AnimatedPage>
  );
}
