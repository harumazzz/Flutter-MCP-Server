import { ToolCallback } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ZodRawShape } from 'zod';

export interface Tool<
  InputArgs extends ZodRawShape,
  OutputArgs extends ZodRawShape,
> {
  name: string;
  title: string;
  description: string;
  input: InputArgs;
  output: OutputArgs;
  execute: ToolCallback<InputArgs>;
}

export function tool<
  InputArgs extends ZodRawShape,
  OutputArgs extends ZodRawShape,
>(config: Tool<InputArgs, OutputArgs>): Tool<InputArgs, OutputArgs> {
  return config;
}
