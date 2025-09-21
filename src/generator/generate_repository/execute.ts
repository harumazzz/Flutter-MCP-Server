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
    }),
    repository_impl: makeOutput({
      name: `${snakeEntity}_repository_impl.dart`,
      content: repositoryImpl,
    }),
  };

  return {
    content: [
      {
        type: 'text',
        text: serialize(result),
      },
    ],
  };
}

function makeOutput(it: { name: string; content: string }): {
  name: string;
  content: string;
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
