import { describe, it, expect } from "vitest";
import { z } from "zod";

const ReadNoteSchema = z.object({ id: z.number().describe("Note ID to read") });

describe("Zod 契约校验测试", () => {
  // 场景1：正常数据
  it("正常参数应该能解析成功", () => {
    const result = ReadNoteSchema.safeParse({ id: 1 });
    expect(result.success).toBe(true); // 类似 C++ 的 ASSERT_TRUE
  });

  // 场景2：大模型传了脏数据 (字符串代替数字)
  it("大模型传了字符串 '1' 应该被拦截并给出清晰报错", () => {
    const result = ReadNoteSchema.safeParse({ id: "1" });
    expect(result.success).toBe(false); // 类似 C++ 的 ASSERT_FALSE
    
    if (!result.success) {
      const errorMsg = result.error.issues[0].message;
      // 断言错误信息是英文的，因为大模型对英文的纠错理解度极高
      expect(errorMsg).toContain("Expected number");
    }
  });
});