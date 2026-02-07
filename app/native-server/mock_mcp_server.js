#!/usr/bin/env node
// Mock MCP HTTP Server for testing
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ListPromptsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const server = new Server(
  {
    name: 'MockChromeMcpServer',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  },
);

// Mock tools
const tools = [
  {
    name: 'get_windows_and_tabs',
    description: 'List all currently open browser windows and tabs',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'chrome_navigate',
    description: 'Navigate to a URL with optional viewport control',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'URL to navigate to' },
      },
    },
  },
  {
    name: 'chrome_screenshot',
    description: 'Take screenshots with various options',
    inputSchema: {
      type: 'object',
      properties: {
        fullPage: { type: 'boolean', description: 'Capture full page' },
      },
    },
  },
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({
          success: true,
          tool: name,
          result: `Mock result for ${name}`,
          timestamp: new Date().toISOString(),
        }),
      },
    ],
  };
});

server.setRequestHandler(ListResourcesRequestSchema, async () => ({ resources: [] }));
server.setRequestHandler(ListPromptsRequestSchema, async () => ({ prompts: [] }));

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Mock MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
