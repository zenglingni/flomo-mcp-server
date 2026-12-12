import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // 明确告诉 Vitest 只在 tests 目录下找测试文件
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8', // 使用 V8 引擎自带的覆盖率统计
      reporter: ['text', 'json', 'html'], // 在终端输出文本表格，同时生成 HTML 网页报告
      exclude: ['build/**', 'tests/**', 'vitest.config.ts'], // 统计覆盖率时，排除测试代码和编译后的代码
    },
  },
});