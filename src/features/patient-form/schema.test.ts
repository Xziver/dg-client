import { describe, it, expect } from "vitest";
import { patientFormSchema } from "./schema";

describe("Patient Form Schema", () => {
  it("accepts a valid minimal form", () => {
    const result = patientFormSchema.safeParse({
      name: "Test Patient",
      soul_color: "C",
    });
    expect(result.success).toBe(true);
  });

  it("accepts a full form with all fields", () => {
    const result = patientFormSchema.safeParse({
      name: "Full Patient",
      gender: "女",
      age: 25,
      height: "165cm",
      weight: "55kg",
      identity: "医生",
      appearance: "黑色长发",
      statement: "这是我的自述",
      portrait_url: null,
      soul_color: "M",
      personality_archives: {
        C: "认知记忆",
        M: "力量记忆",
        Y: "和谐记忆",
        K: "意志记忆",
      },
      ideal_projection: "理想自我",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty name", () => {
    const result = patientFormSchema.safeParse({
      name: "",
      soul_color: "C",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toContain("name");
    }
  });

  it("rejects name longer than 64 chars", () => {
    const result = patientFormSchema.safeParse({
      name: "a".repeat(65),
      soul_color: "C",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing soul_color", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid soul_color", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
      soul_color: "X",
    });
    expect(result.success).toBe(false);
  });

  it("accepts all four soul colors", () => {
    for (const color of ["C", "M", "Y", "K"] as const) {
      const result = patientFormSchema.safeParse({
        name: "Test",
        soul_color: color,
      });
      expect(result.success).toBe(true);
    }
  });

  it("accepts age as number within range", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
      soul_color: "C",
      age: 30,
    });
    expect(result.success).toBe(true);
  });

  it("rejects negative age", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
      soul_color: "C",
      age: -1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects age over 999", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
      soul_color: "C",
      age: 1000,
    });
    expect(result.success).toBe(false);
  });

  it("accepts empty string as age (for empty form field)", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
      soul_color: "C",
      age: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects identity longer than 128 chars", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
      soul_color: "C",
      identity: "x".repeat(129),
    });
    expect(result.success).toBe(false);
  });

  it("accepts null portrait_url", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
      soul_color: "C",
      portrait_url: null,
    });
    expect(result.success).toBe(true);
  });

  it("accepts partial personality_archives", () => {
    const result = patientFormSchema.safeParse({
      name: "Test",
      soul_color: "C",
      personality_archives: {
        C: "认知记忆",
      },
    });
    expect(result.success).toBe(true);
  });
});
