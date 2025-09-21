import { z } from 'zod';
import { tool } from '../../server/schema/tool.js';

export const createFlutterProjectTool = tool({
  name: 'createFlutterProjectCommands',
  title: 'Create Flutter Project Commands Generator',
  description:
    'ONLY generates shell commands to create a Flutter project structure when EXPLICITLY requested by the user. This tool exclusively creates project setup commands and should NOT be called automatically with other operations. Use this tool only when the user specifically asks to create a new Flutter project. This tool does NOT execute anything; Please ask the user to run the commands in their terminal.',
  input: {
    projectName: z
      .string()
      .describe("The name of the project in snake_case, e.g., 'my_cool_app'."),
  },
  output: {
    commands: z
      .array(z.string())
      .describe('An ordered list of shell commands the user should execute.'),
    explanation: z
      .string()
      .describe('A brief, user-friendly explanation of what the commands do.'),
    structure: z.string().describe('The directory structure to be created.'),
  },
  execute: async ({ projectName }) => {
    const { execute } = await import('./command.js');
    return execute({ projectName });
  },
});
