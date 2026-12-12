#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { FlomoClient } from "./flomo.js"; // 注意 NodeNext 模式下必须带 .js

// 解析命令行参数 (类似 C++ 的 argc, argv)
function parseArgs() {
  const args: Record<string, string> = {};
  process.argv.slice(2).forEach((arg: string) => {
    if (arg.startsWith("--")) {
      const [key, value] = arg.slice(2).split("=");
      args[key] = value;
    }
  });
  return args;
}

const args = parseArgs();
const apiUrl = args.flomo_api_url || process.env.FLOMO_API_URL || "";

const server = new Server(
  { name: "flomo-mcp", version: "0.1.0" },
  { capabilities: { tools: {} } } // 声明 Server 具备“工具”能力
);

// 💡 Zod Schemas 定义：这是参数的“单一事实来源”
const WriteNoteSchema = z.object({ content: z.string().describe("Text content (Markdown)") });
const SearchNoteSchema = z.object({ keyword: z.string().describe("Keyword to search") });
const ReadNoteSchema = z.object({ id: z.number().describe("Note ID to read") });
const DeleteNoteSchema = z.object({ id: z.number().describe("Note ID to delete") });

// 注册工具列表
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      // zodToJsonSchema 自动把 Zod 规则翻译成大模型能看懂的 JSON Schema
      { name: "write_note", description: "Write note to flomo", inputSchema: zodToJsonSchema(WriteNoteSchema) },
      { name: "search_note", description: "Search notes by keyword", inputSchema: zodToJsonSchema(SearchNoteSchema) },
      { name: "read_note", description: "Read a specific note by ID", inputSchema: zodToJsonSchema(ReadNoteSchema) },
      { name: "delete_note", description: "Delete a note by ID", inputSchema: zodToJsonSchema(DeleteNoteSchema) },
    ],
  };
});

// 处理工具调用路由
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: toolArgs } = request.params;

  if (name === "write_note" && !apiUrl) throw new Error("flomo API URL not set");
  const flomo = new FlomoClient({ apiUrl });

  try {
    switch (name) {
      case "write_note": {
        // safeParse：如果参数错误，不会让进程崩溃，而是返回一个错误对象
        const parsed = WriteNoteSchema.safeParse(toolArgs);
        if (!parsed.success) throw new Error(`参数校验失败: ${parsed.error.message}`);
        const result = await flomo.writeNote({ content: parsed.data.content });
        return { content: [{ type: "text", text: `Write success: ${JSON.stringify(result)}` }] };
      }
      case "search_note": {
        const parsed = SearchNoteSchema.safeParse(toolArgs);
        if (!parsed.success) throw new Error(`参数校验失败: ${parsed.error.message}`);
        const result = await flomo.searchNote({ keyword: parsed.data.keyword });
        return { content: [{ type: "text", text: `Found ${result.total} notes:\n${JSON.stringify(result.data, null, 2)}` }] };
      }
      case "read_note": {
        const parsed = ReadNoteSchema.safeParse(toolArgs);
        if (!parsed.success) throw new Error(`参数校验失败: ${parsed.error.message}`);
        const note = await flomo.readNote({ id: parsed.data.id });
        return { content: [{ type: "text", text: `Note Details:\n${JSON.stringify(note, null, 2)}` }] };
      }
      case "delete_note": {
        const parsed = DeleteNoteSchema.safeParse(toolArgs);
        if (!parsed.success) throw new Error(`参数校验失败: ${parsed.error.message}`);
        const result = await flomo.deleteNote({ id: parsed.data.id });
        return { content: [{ type: "text", text: result.message }] };
      }
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: any) {
    // 💡 统一异常拦截：把错误包装成 isError: true 丢给大模型，大模型就能自我纠错重试
    return { content: [{ type: "text", text: `Execution failed: ${error.message}` }], isError: true };
  }
});

async function main() {
  const transport = new StdioServerTransport(); // 使用 Stdio 通信
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});