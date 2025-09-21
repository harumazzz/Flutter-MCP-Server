import { tool } from '../../server/schema/tool.js';
import { z } from 'zod';

export const generateModelTool = tool({
  name: 'generateModelCommands',
  title: 'Model and Entity generators',
  description:
    'ONLY generates data models and domain entities with Freezed annotations when EXPLICITLY requested by the user. This tool exclusively creates model files and should NOT be called automatically with other operations. Use this tool only when the user specifically asks for data models or entities. Creates both data models (with fromJson/toJson) and domain entities (with mapper extensions). Uses @JsonKey annotations for easy customization and follows clean architecture patterns.',
  input: {
    entity: z.string().describe('The name of the entity, e.g., User, Major.'),
    feature: z
      .string()
      .describe('The name of the feature, e.g., Authentication, Academic.'),
    fields: z
      .array(
        z.object({
          name: z.string().describe('Field name, e.g., id, email, name.'),
          type: z.string().describe('Dart type, e.g., int, String, String?.'),
          isRequired: z.boolean().describe('Whether the field is required.'),
          jsonKey: z
            .string()
            .optional()
            .describe('Custom JSON key if different from field name.'),
        })
      )
      .describe('List of fields for the model.'),
    modelType: z
      .array(z.enum(['request', 'response'] as const))
      .describe(
        'Types of models to generate - request models have toJson, response models have fromJson. Can generate both.'
      ),
  },
  output: {
    dataModels: z.array(
      z.object({
        name: z
          .string()
          .describe(
            'The name of the data model file, e.g., user_response.dart'
          ),
        content: z.string().describe('The content of the data model class.'),
        modelType: z.string().describe('The type of model (request/response).'),
      })
    ),
    domainEntity: z.object({
      name: z
        .string()
        .describe('The name of the domain entity file, e.g., user.dart'),
      content: z.string().describe('The content of the domain entity class.'),
    }),
  },
  execute: async e => {
    const { execute } = await import('./execute.js');
    const result = execute({ ...e, modelType: new Set(e.modelType) });
    return result;
  },
});
