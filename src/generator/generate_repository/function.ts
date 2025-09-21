import { tool } from '../../server/schema/tool.js';
import { z } from 'zod';

export const generateRepositoryTool = tool({
  name: 'generateRepositoryCommands',
  title: 'Repository generator',
  description:
    'ONLY generates repository files (abstract repository interface and implementation) when EXPLICITLY requested by the user. This tool should NOT be called automatically or as part of other operations. Only use this tool when the user specifically asks for repository pattern files. Creates clean architecture pattern with separation of concerns and TODO comments for custom implementation.',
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
    abstract_repository: z.object({
      name: z
        .string()
        .describe(
          'The name of the abstract repository file, e.g., user_repository.dart'
        ),
      content: z
        .string()
        .describe('The content of the abstract repository interface.'),
    }),
    repository_impl: z.object({
      name: z
        .string()
        .describe(
          'The name of the repository implementation file, e.g., user_repository_impl.dart'
        ),
      content: z
        .string()
        .describe('The content of the repository implementation.'),
    }),
  },
  execute: async e => {
    const { execute } = await import('./execute.js');
    const result = execute(e);
    return result;
  },
});
