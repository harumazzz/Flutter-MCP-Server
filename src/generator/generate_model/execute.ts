import { GenerateModelRequest, ModelType } from './schema/request.js';
import { pascalCase, snakeCase } from 'change-case';
import { GenerateModelResponse } from './schema/response.js';
import { serialize } from '../../utils/json.js';
import { tree } from '../create_project/command.js';

export function execute(it: GenerateModelRequest): GenerateModelResponse {
  const snakeEntity = snakeCase(it.entity);
  const domainEntity = generateDomainEntity(it);

  const dataModels = Array.from(it.modelType).map(modelType => {
    const dataModel = generateDataModel({ ...it, modelType });
    return makeModelOutput({
      name: `${snakeEntity}_${modelType}.dart`,
      content: dataModel,
      requiredPath: `lib/data/models/${snakeEntity}_${modelType}.dart`,
      modelType,
    });
  });

  const domainEntityOutput = makeOutput({
    name: `${snakeEntity}.dart`,
    content: domainEntity,
    requiredPath: `lib/domain/entities/${snakeEntity}.dart`,
  });

  const allPaths = [
    ...dataModels.map(dm => dm.requiredPath),
    domainEntityOutput.requiredPath,
  ];

  return {
    content: [
      {
        type: 'text',
        text: serialize({
          description: 'CRITICAL PATH INSTRUCTIONS - READ FIRST',
          mandatory_paths: {
            data_model_files: dataModels.map(dm => dm.requiredPath),
            domain_entity_file: domainEntityOutput.requiredPath,
          },
          critical_warning:
            'DO NOT create files anywhere else. These paths are ABSOLUTE and FINAL.',
          feature: it.feature,
          entity: it.entity,
          modelTypes: Array.from(it.modelType),
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'Explain to the LLM the generated Model files',
          explanation:
            'CRITICAL: You MUST follow the EXACT folder structure below. DO NOT deviate from this structure.\n\n' +
            `The result are data model and domain entity files with Freezed annotations. You need to create these files in the user's Flutter project.\n\n` +
            'MANDATORY FOLDER STRUCTURE:\n' +
            tree() +
            '\n\n' +
            `EXACT FILE PLACEMENT - Entity: '${it.entity}':\n` +
            `Data models MUST be placed in: lib/data/models/\n` +
            `Domain entity MUST be placed in: lib/domain/entities/\n\n` +
            'CRITICAL RULES:\n' +
            `1. Use the EXACT path structure: lib/data/models/ for data models\n` +
            `2. Use the EXACT path structure: lib/domain/entities/ for domain entities\n` +
            '3. DO NOT create files in lib/models/ - this is WRONG\n' +
            '4. DO NOT create files in lib/entities/ - this is WRONG\n' +
            '5. DO NOT mix data models and domain entities in the same folder\n\n' +
            'EXACT PATHS FOR THIS REQUEST:\n' +
            allPaths.map(path => `- ${path}`).join('\n') +
            '\n\n' +
            'EXAMPLES OF WRONG PATHS (DO NOT USE):\n' +
            '- lib/models/ (WRONG - should be lib/data/models/)\n' +
            '- lib/entities/ (WRONG - should be lib/domain/entities/)\n' +
            '- lib/data/entity/ (WRONG - should be lib/domain/entities/)\n' +
            '- lib/domain/models/ (WRONG - should be lib/data/models/)\n\n' +
            `The data models contain the request/response classes with JSON serialization. The domain entity contains the business logic entity with mapper extensions.\n` +
            'Dependencies are already setup. You only need to create the Dart files in the EXACT structure specified above.',
        }),
      },
      ...dataModels.map(dataModel => ({
        type: 'text' as const,
        text: serialize({
          description: `DATA MODEL FILE (${dataModel.modelType.toUpperCase()}) - MUST be placed at the exact path shown`,
          requiredPath: dataModel.requiredPath,
          fileName: dataModel.name,
          content: dataModel.content,
        }),
      })),
      {
        type: 'text',
        text: serialize({
          description:
            'DOMAIN ENTITY FILE - MUST be placed at the exact path shown',
          requiredPath: domainEntityOutput.requiredPath,
          fileName: domainEntityOutput.name,
          content: domainEntityOutput.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'FINAL REMINDER - File Placement Rules',
          criticalInstructions: [
            `The entity name is: '${it.entity}' (snake_case: '${snakeEntity}')`,
            ...dataModels.map(
              dm => `Create ${dm.modelType} model in: ${dm.requiredPath}`
            ),
            `Create domain entity in: ${domainEntityOutput.requiredPath}`,
            'Use EXACT folder structure for clean architecture',
            'Data models go in lib/data/models/ - for JSON serialization',
            'Domain entities go in lib/domain/entities/ - for business logic',
            'These paths are FINAL and CANNOT be changed',
          ],
          finalPaths: allPaths,
        }),
      },
    ],
  };
}

function makeOutput(it: {
  name: string;
  content: string;
  requiredPath?: string;
}): {
  name: string;
  content: string;
  requiredPath?: string;
} {
  return it;
}

function makeModelOutput(it: {
  name: string;
  content: string;
  requiredPath?: string;
  modelType: ModelType;
}): {
  name: string;
  content: string;
  requiredPath?: string;
  modelType: ModelType;
} {
  return it;
}

function generateDataModel(params: {
  entity: string;
  fields: GenerateModelRequest['fields'];
  modelType: ModelType;
}) {
  const { entity, fields, modelType } = params;
  const entityPascal = pascalCase(entity);
  const modelName = `${entityPascal}${pascalCase(modelType)}`;

  let imports = `import 'package:freezed_annotation/freezed_annotation.dart';`;

  if (modelType === 'response') {
    imports += `\nimport '../../domain/entities/${snakeCase(entity)}.dart';`;
  }

  let factoryParams = '';
  let jsonKeyAnnotations = '';

  fields.forEach((field, index) => {
    const isLast = index === fields.length - 1;
    const jsonKey = field.jsonKey || field.name;

    if (field.jsonKey && field.jsonKey !== field.name) {
      jsonKeyAnnotations += `    @JsonKey(name: '${jsonKey}')\n`;
    }

    const requiredKeyword = field.isRequired ? 'required final' : 'final';
    factoryParams += `    ${jsonKeyAnnotations}${requiredKeyword} ${field.type} ${field.name}${isLast ? ',' : ','}`;

    if (!isLast) {
      factoryParams += '\n';
    }

    jsonKeyAnnotations = '';
  });

  let content = `${imports}

part '${snakeCase(entity)}_${modelType}.freezed.dart';
part '${snakeCase(entity)}_${modelType}.g.dart';

@freezed
${modelType === 'request' ? 'abstract class' : 'sealed class'} ${modelName} with _$${modelName} {
  const factory ${modelName}({
${factoryParams}
  }) = _${modelName};

  factory ${modelName}.fromJson(
    final Map<String, dynamic> json,
  ) => _$${modelName}FromJson(json);`;

  if (modelType === 'request') {
    content += `

  @override
  Map<String, dynamic> toJson();`;
  }

  content += `
}`;

  if (modelType === 'response') {
    const entityName = pascalCase(entity);

    content += `

extension ${modelName}Mapper on ${modelName} {
  ${entityName} toEntity() => ${entityName}(`;

    fields.forEach((field, index) => {
      const isLast = index === fields.length - 1;
      if (field.type.includes('?') && !field.isRequired) {
        content += `\n    ${field.name}: ${field.name} ?? ''${isLast ? '' : ','}`;
      } else {
        content += `\n    ${field.name}: ${field.name}${isLast ? '' : ','}`;
      }
    });

    content += `\n  );
}`;
  }

  return content;
}

function generateDomainEntity({ entity, fields }: GenerateModelRequest) {
  const entityPascal = pascalCase(entity);

  let factoryParams = '';

  fields.forEach((field, index) => {
    const isLast = index === fields.length - 1;
    const requiredKeyword = field.isRequired ? 'required final' : 'final';
    const cleanType = field.type.replace('?', '');
    factoryParams += `    ${requiredKeyword} ${cleanType} ${field.name}${isLast ? ',' : ','}`;

    if (!isLast) {
      factoryParams += '\n';
    }
  });

  const content = `import 'package:freezed_annotation/freezed_annotation.dart';

part '${snakeCase(entity)}.freezed.dart';

@freezed
sealed class ${entityPascal} with _$${entityPascal} {
  const factory ${entityPascal}({
${factoryParams}
  }) = _${entityPascal};
}`;

  return content;
}
