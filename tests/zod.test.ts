import { describe, it, expect } from "vitest";
import { z } from "zod";

const ReadNoteSchema = z.object({ id: z.number().describe("Note ID to read") });

describe("Zod 契约校验测试", () => {
  it("正常参数应该能解析成功", () => {
    const result = ReadNoteSchema.safeParse({ id: 1 });
    expect(result.success).toBe(true);
  });

  it("大模型传了字符串 '1' 应该被拦截并给出清晰报错", () => {
    const result = ReadNoteSchema.safeParse({ id: "1" });
    expect(result.success).toBe(false);
    
    if (!result.success) {
      const errorMsg = result.error.issues[0].message;
      expect(errorMsg).toContain("Expected number");
    }
  });
});
