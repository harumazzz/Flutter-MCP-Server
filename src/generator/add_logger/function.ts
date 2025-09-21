import { tool } from '../../server/schema/tool.js';
import { z } from 'zod';

export const addLoggerTool = tool({
  name: 'addLoggerCommand',
  title: 'Add Logger to your Flutter project',
  description:
    'ONLY generates logger classes when EXPLICITLY requested by the user. This tool exclusively creates logger files and should NOT be called automatically with other operations. Use this tool only when the user specifically asks for logging functionality.',
  input: {
    hasLogger: z
      .boolean()
      .describe(
        'Whether the project already has a logger. Please check pubspec.yaml for dependencies named logger.'
      ),
  },
  output: {
    commands: z
      .string()
      .optional()
      .describe(
        'The commands to run in the terminal (if logger dependency is needed).'
      ),
    appLogger: z.object({
      name: z.string().describe('The name of the app_logger.dart file.'),
      content: z
        .string()
        .describe('The content of the interface app_logger.dart file.'),
    }),
    devLogger: z.object({
      name: z.string().describe('The name of the dev_logger.dart file.'),
      content: z.string().describe('The content of the dev_logger.dart file.'),
    }),
    prodLogger: z.object({
      name: z.string().describe('The name of the prod_logger.dart file.'),
      content: z.string().describe('The content of the prod_logger.dart file.'),
    }),
  },
  execute: async e => {
    const { execute } = await import('./execute.js');
    const result = execute(e);
    return result;
  },
});
