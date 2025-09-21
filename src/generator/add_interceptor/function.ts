import { tool } from '../../server/schema/tool.js';
import { z } from 'zod';

export const addInterceptorTool = tool({
  name: 'addInterceptorCommand',
  title: 'Add Interceptors to your Flutter project',
  description:
    'ONLY generates interceptor classes (auth, logging, cache) when EXPLICITLY requested by the user. This tool exclusively creates interceptor files and should NOT be called automatically with other operations. Use this tool only when the user specifically asks for interceptors using Dio.',
  input: {
    hasDio: z
      .boolean()
      .describe(
        'Whether the project already has Dio. Please check pubspec.yaml for dependencies named dio.'
      ),
    hasLogger: z
      .boolean()
      .describe(
        'Whether the project already has a logger. Please check pubspec.yaml for dependencies named logger.'
      ),
    interceptors: z.object({
      auth: z.boolean().describe('Whether to generate auth interceptor.'),
      logging: z.boolean().describe('Whether to generate logging interceptor.'),
      cache: z.boolean().describe('Whether to generate cache interceptor.'),
    }),
  },
  output: {
    commands: z
      .string()
      .optional()
      .describe(
        'The commands to run in the terminal (if dependencies are needed).'
      ),
    authInterceptor: z
      .object({
        name: z
          .string()
          .describe('The name of the auth_interceptor.dart file.'),
        content: z
          .string()
          .describe('The content of the auth_interceptor.dart file.'),
      })
      .optional(),
    loggingInterceptor: z
      .object({
        name: z
          .string()
          .describe('The name of the logging_interceptor.dart file.'),
        content: z
          .string()
          .describe('The content of the logging_interceptor.dart file.'),
      })
      .optional(),
    cacheInterceptor: z
      .object({
        name: z
          .string()
          .describe('The name of the cache_interceptor.dart file.'),
        content: z
          .string()
          .describe('The content of the cache_interceptor.dart file.'),
      })
      .optional(),
  },
  execute: async e => {
    const { execute } = await import('./execute.js');
    const result = execute(e);
    return result;
  },
});
