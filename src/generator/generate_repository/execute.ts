import { GenerateRepositoryRequest } from './schema/request.js';
import { pascalCase, snakeCase } from 'change-case';
import { GenerateRepositoryResponse } from './schema/response.js';
import { serialize } from '../../utils/json.js';

export function execute(
  it: GenerateRepositoryRequest
): GenerateRepositoryResponse {
  const snakeEntity = snakeCase(it.entity);
  const abstractRepository = generateAbstractRepository(it);
  const repositoryImpl = generateRepositoryImpl(it);

  // Return structured JSON that matches the output schema
  const result = {
    abstract_repository: makeOutput({
      name: `${snakeEntity}_repository.dart`,
      content: abstractRepository,
      requiredPath: `lib/domain/repositories/${snakeEntity}_repository.dart`,
    }),
    repository_impl: makeOutput({
      name: `${snakeEntity}_repository_impl.dart`,
      content: repositoryImpl,
      requiredPath: `lib/data/repositories/${snakeEntity}_repository_impl.dart`,
    }),
  };

  return {
    content: [
      {
        type: 'text',
        text: serialize({
          description: 'CRITICAL PATH INSTRUCTIONS - READ FIRST',
          mandatory_paths: {
            abstract_repository_file: result.abstract_repository.requiredPath,
            repository_implementation_file: result.repository_impl.requiredPath,
          },
          critical_warning:
            'DO NOT create files anywhere else. These paths are ABSOLUTE and FINAL.',
          feature: it.feature,
          entity: it.entity,
          operations: Array.from(it.operation),
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'Explain to the LLM the generated Repository files',
          explanation:
            'CRITICAL: You MUST follow the EXACT folder structure below. DO NOT deviate from this structure.\n\n' +
            'The result contains 2 repository files following Clean Architecture pattern:\n' +
            '1. Abstract Repository Interface (domain layer)\n' +
            '2. Repository Implementation (data layer)\n\n' +
            'MANDATORY FOLDER STRUCTURE:\n' +
            'lib/\n' +
            '  domain/\n' +
            '    repositories/\n' +
            `      ${snakeEntity}_repository.dart    (Abstract interface)\n` +
            '  data/\n' +
            '    repositories/\n' +
            `      ${snakeEntity}_repository_impl.dart   (Implementation)\n\n` +
            'EXACT FILE PLACEMENT:\n' +
            `Abstract Repository MUST be placed in: lib/domain/repositories/\n` +
            `Repository Implementation MUST be placed in: lib/data/repositories/\n\n` +
            'CRITICAL RULES:\n' +
            '1. Use the EXACT path structure for each layer\n' +
            '2. Abstract repository goes in domain/repositories/\n' +
            '3. Implementation goes in data/repositories/\n' +
            '4. DO NOT create files in lib/repositories/ - this is WRONG\n' +
            '5. DO NOT mix domain and data files in the same folder\n' +
            '6. The Clean Architecture separation is NON-NEGOTIABLE\n\n' +
            'EXACT PATHS FOR THIS REQUEST:\n' +
            `- ${result.abstract_repository.requiredPath}\n` +
            `- ${result.repository_impl.requiredPath}\n\n` +
            'EXAMPLES OF WRONG PATHS (DO NOT USE):\n' +
            '- lib/repositories/ (WRONG - missing layer separation)\n' +
            '- lib/services/repositories/ (WRONG - should be domain/data)\n' +
            `- lib/domain/repositories/${snakeEntity}_repository_impl.dart (WRONG - impl should be in data)\n` +
            `- lib/data/repositories/${snakeEntity}_repository.dart (WRONG - abstract should be in domain)\n` +
            '- lib/features/repositories/ (WRONG - should use domain/data layers)\n\n' +
            'CLEAN ARCHITECTURE PRINCIPLES:\n' +
            '- Abstract repository defines the contract (domain layer)\n' +
            '- Implementation provides the actual data access logic (data layer)\n' +
            '- Domain layer depends on abstractions, not implementations\n' +
            `- Repository handles ${Array.from(it.operation).join(', ')} operations for ${it.entity}\n` +
            '- Implementation contains TODO comments for custom data source integration',
        }),
      },
      {
        type: 'text',
        text: serialize({
          description:
            'ABSTRACT REPOSITORY - MUST be placed at the exact path shown',
          requiredPath: result.abstract_repository.requiredPath,
          fileName: result.abstract_repository.name,
          content: result.abstract_repository.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description:
            'REPOSITORY IMPLEMENTATION - MUST be placed at the exact path shown',
          requiredPath: result.repository_impl.requiredPath,
          fileName: result.repository_impl.name,
          content: result.repository_impl.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'FINAL REMINDER - File Placement Rules',
          criticalInstructions: [
            `The entity name is: '${it.entity}' (snake_case: '${snakeEntity}')`,
            'Create EXACT folder structures for both domain and data layers',
            `Abstract repository: lib/domain/repositories/${snakeEntity}_repository.dart`,
            `Repository implementation: lib/data/repositories/${snakeEntity}_repository_impl.dart`,
            'Do NOT use lib/repositories/ or any simplified structure',
            'Maintain Clean Architecture layer separation',
            'These paths are FINAL and CANNOT be changed',
            `Repository supports: ${Array.from(it.operation).join(', ')} operations`,
          ],
          finalPaths: [
            result.abstract_repository.requiredPath,
            result.repository_impl.requiredPath,
          ],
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

function generateAbstractRepository({
  entity,
  operation,
}: GenerateRepositoryRequest) {
  const entityPascal = pascalCase(entity);
  const entityLower = entity.toLowerCase();

  let repository = `abstract class ${entityPascal}Repository {`;

  const methods = [];

  if (operation.includes('create')) {
    methods.push(`
  Future<${entityPascal}> create(${entityPascal} ${entityLower});`);
  }

  if (operation.includes('read')) {
    methods.push(`
  Future<List<${entityPascal}>> getAll();

  Future<${entityPascal}> getById(String id);

  Future<List<${entityPascal}>> getPaginated({
    required int page,
    required int limit,
  });

  Future<List<${entityPascal}>> search(String query);`);
  }

  if (operation.includes('update')) {
    methods.push(`
  Future<${entityPascal}> update(${entityPascal} ${entityLower});`);
  }

  if (operation.includes('delete')) {
    methods.push(`
  Future<bool> delete(String id);

  Future<int> deleteMany(List<String> ids);`);
  }

  repository += methods.join('\n') + '\n}\n';
  return repository;
}

function generateRepositoryImpl({
  entity,
  operation,
}: GenerateRepositoryRequest) {
  const entityPascal = pascalCase(entity);
  const entityLower = entity.toLowerCase();
  const entitySnake = snakeCase(entity);

  let implementation = `import '../../domain/repositories/${entitySnake}_repository.dart';

class ${entityPascal}RepositoryImpl implements ${entityPascal}Repository {
  // TODO: Add your data sources here

  const ${entityPascal}RepositoryImpl({
    // TODO: Add required dependencies
  });`;

  if (operation.includes('create')) {
    implementation += `

  @override
  Future<${entityPascal}> create(${entityPascal} ${entityLower}) async {
    try {
      // TODO: Implement create logic
      throw UnimplementedError('TODO: Implement create method');
    } catch (e) {
      rethrow;
    }
  }`;
  }

  if (operation.includes('read')) {
    implementation += `

  @override
  Future<List<${entityPascal}>> getAll() async {
    try {
      // TODO: Implement getAll logic
      throw UnimplementedError('TODO: Implement getAll method');
    } catch (e) {
      rethrow;
    }
  }

  @override
  Future<${entityPascal}> getById(String id) async {
    try {
      // TODO: Implement getById logic
      throw UnimplementedError('TODO: Implement getById method');
    } catch (e) {
      rethrow;
    }
  }

  @override
  Future<List<${entityPascal}>> getPaginated({
    required int page,
    required int limit,
  }) async {
    try {
      // TODO: Implement pagination logic
      throw UnimplementedError('TODO: Implement getPaginated method');
    } catch (e) {
      rethrow;
    }
  }

  @override
  Future<List<${entityPascal}>> search(String query) async {
    try {
      // TODO: Implement search logic
      throw UnimplementedError('TODO: Implement search method');
    } catch (e) {
      rethrow;
    }
  }`;
  }

  if (operation.includes('update')) {
    implementation += `

  @override
  Future<${entityPascal}> update(${entityPascal} ${entityLower}) async {
    try {
      // TODO: Implement update logic
      throw UnimplementedError('TODO: Implement update method');
    } catch (e) {
      rethrow;
    }
  }`;
  }

  if (operation.includes('delete')) {
    implementation += `

  @override
  Future<bool> delete(String id) async {
    try {
      // TODO: Implement delete logic
      throw UnimplementedError('TODO: Implement delete method');
    } catch (e) {
      rethrow;
    }
  }

  @override
  Future<int> deleteMany(List<String> ids) async {
    try {
      // TODO: Implement deleteMany logic
      throw UnimplementedError('TODO: Implement deleteMany method');
    } catch (e) {
      rethrow;
    }
  }`;
  }

  implementation += `
}
`;

  return implementation;
}
