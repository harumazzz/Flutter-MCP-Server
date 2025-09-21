import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { tools } from './tools.js';
import { logger } from '../utils/logger.js';

async function run(): Promise<void> {
  const transport = new StdioServerTransport();
  const server = new McpServer({
    name: 'flutter-code-generator',
    version: '1.0.0',
  });
  logger.info('🚀 Starting Flutter Code Generator MCP Server');
  tools.forEach(tool =>
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.description,
        inputSchema: tool.input as any,
      },
      async (args: any, context) => await tool.execute(args, context)
    )
  );
  await server.connect(transport);
}

export default run;
