import { tool } from '../../server/schema/tool.js';
import { z } from 'zod';

export const generateBlocTool = tool({
  name: 'generateBlocCommands',
  title: 'Bloc command generators',
  description:
    'ONLY generates BLoC files (state, event, bloc) with Freezed annotations for a Flutter project. This tool EXCLUSIVELY creates bloc pattern files and does NOT create repositories, models, services, or any other components. Do NOT call any other tools when using this function. Uses modern patterns with immutable data classes and code generation to reduce boilerplate.',
  input: {
    entity: z.string().describe('The name of the entity, e.g., User.'),
    feature: z
      .string()
      .describe('The name of the feature, e.g., Authentication.'),
    operation: z.array(
      z
        .enum(['create', 'update', 'delete', 'read'] as const)
        .describe(
          "The list of operations to generate, e.g., ['create', 'update']."
        )
    ),
  },
  output: {
    state: z.object({
      name: z
        .string()
        .describe('The name of the state class, e.g., user_state.dart'),
      content: z.string().describe('The content of the state class.'),
    }),
    event: z.object({
      name: z
        .string()
        .describe('The name of the event class, e.g., user_event.dart'),
      content: z.string().describe('The content of the event class.'),
    }),
    bloc: z.object({
      name: z
        .string()
        .describe('The name of the bloc class, e.g., user_bloc.dart'),
      content: z.string().describe('The content of the bloc class.'),
    }),
  },
  execute: async e => {
    const { execute } = await import('./execute.js');
    const result = execute({ ...e, operation: new Set(e.operation) });
    return result;
  },
});
