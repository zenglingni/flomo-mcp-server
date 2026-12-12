/**
 * Service 层：专门处理业务逻辑和外部 API 交互
 */
export class FlomoClient {
  // C++ 的 private const string
  private readonly apiUrl: string;

  // 模拟数据库：用于本地单测和未实现 API 的本地验证
  private readonly mockDatabase = [
    { id: 1, content: "今天学习了 MCP 协议 #AI", tag: "AI", created_at: "2026-12-11 10:00:00" },
    { id: 2, content: "买牛奶、鸡蛋、面包 #生活", tag: "生活", created_at: "2026-12-11 11:30:00" },
    { id: 3, content: "TypeScript 接口与泛型练习 #技术", tag: "技术", created_at: "2026-12-11 14:00:00" },
  ];

  constructor({ apiUrl }: { apiUrl: string }) {
    this.apiUrl = apiUrl;
  }

  // 1. 写入笔记 (真实网络请求)
  async writeNote({ content }: { content: string }) {
    if (!content) throw new Error("invalid content");

    const resp = await fetch(this.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, content_type: "markdown" }),
    });

    if (!resp.ok) throw new Error(`request failed with status ${resp.statusText}`);
    
    const result = await resp.json();
    // 数据加工：利用 flomo 返回的 slug 拼接可直接点击的网页链接
    if (result?.memo?.slug) {
      result.memo.url = `https://v.flomoapp.com/mine/?memo_id=${result.memo.slug}`;
    }
    return result;
  }

  // 2. 搜索笔记 (本地模拟)
  async searchNote({ keyword }: { keyword: string }) {
    if (!keyword) throw new Error("keyword is required");

    // 类似 C++ 的 std::find_if 搭配 Lambda 表达式
    const results = this.mockDatabase.filter(item => 
      item.content.includes(keyword) || item.tag.includes(keyword)
    );

    return { keyword, total: results.length, data: results };
  }

  // 3. 读取详情 (本地模拟)
  async readNote({ id }: { id: number }) {
    if (!id) throw new Error("note id is required");

    const note = this.mockDatabase.find(item => item.id === id);
    if (!note) throw new Error(`找不到 ID 为 ${id} 的笔记`); // 抛出业务异常
    return note;
  }

  // 4. 删除笔记 (本地模拟)
  async deleteNote({ id }: { id: number }) {
    if (!id) throw new Error("note id is required");

    // 模拟越权拦截：ID 3 不允许删除
    if (id === 3) throw new Error(`无法删除 ID 为 ${id} 的笔记，权限不足`);

    const note = this.mockDatabase.find(item => item.id === id);
    if (!note) throw new Error(`找不到 ID 为 ${id} 的笔记，无法删除`);

    return { success: true, message: `笔记 (ID: ${id}) 已成功删除` };
  }
}