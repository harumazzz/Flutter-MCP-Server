import { GenerateBlocRequest } from './schema/request.js';
import { pascalCase, snakeCase } from 'change-case';
import { GenerateBlocResponse } from './schema/response.js';
import { serialize } from '../../utils/json.js';
import { tree } from '../create_project/command.js';

export function execute(it: GenerateBlocRequest): GenerateBlocResponse {
  const snakeEntity = snakeCase(it.entity);
  const state = generateState(it);
  const event = generateEvent(it);
  const bloc = generateBloc(it);
  const result = {
    state: makeOutput({
      name: `${snakeEntity}_state.dart`,
      content: state,
      requiredPath: `lib/features/presentation/bloc/${snakeEntity}/${snakeEntity}_state.dart`,
    }),
    event: makeOutput({
      name: `${snakeEntity}_event.dart`,
      content: event,
      requiredPath: `lib/features/presentation/bloc/${snakeEntity}/${snakeEntity}_event.dart`,
    }),
    bloc: makeOutput({
      name: `${snakeEntity}_bloc.dart`,
      content: bloc,
      requiredPath: `lib/features/presentation/bloc/${snakeEntity}/${snakeEntity}_bloc.dart`,
    }),
  };

  return {
    content: [
      {
        type: 'text',
        text: serialize({
          description: 'CRITICAL PATH INSTRUCTIONS - READ FIRST',
          mandatory_paths: {
            state_file: result.state.requiredPath,
            event_file: result.event.requiredPath,
            bloc_file: result.bloc.requiredPath,
          },
          critical_warning:
            'DO NOT create files anywhere else. These paths are ABSOLUTE and FINAL.',
          feature: it.feature,
          entity: it.entity,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'Explain to the LLM the generated BLoC files',
          explaination:
            'CRITICAL: You MUST follow the EXACT folder structure below. DO NOT deviate from this structure.\n\n' +
            "The result are state, event, and bloc files with Freezed annotations. You need to create these files in the user's Flutter project.\n\n" +
            'MANDATORY FOLDER STRUCTURE:\n' +
            tree() +
            '\n\n' +
            `EXACT FILE PLACEMENT - Entity: '${it.entity}':\n` +
            `ALL BLoC files MUST be placed in: lib/features/presentation/bloc/${snakeEntity}/\n\n` +
            'CRITICAL RULES:\n' +
            `1. Use the EXACT path structure: lib/features/presentation/bloc/${snakeEntity}/\n` +
            `2. Each BLoC gets its own folder named after the entity\n` +
            '3. DO NOT create files in lib/presentation/bloc/ - this is WRONG\n' +
            '4. DO NOT create simplified folder structures\n' +
            '5. DO NOT mix different entities in the same folder\n\n' +
            'EXACT PATHS FOR THIS REQUEST:\n' +
            `- ${result.state.requiredPath}\n` +
            `- ${result.event.requiredPath}\n` +
            `- ${result.bloc.requiredPath}\n\n` +
            'EXAMPLES OF WRONG PATHS (DO NOT USE):\n' +
            '- lib/presentation/bloc/ (WRONG - too shallow)\n' +
            '- lib/features/bloc/ (WRONG - missing presentation layer)\n' +
            '- lib/bloc/ (WRONG - completely wrong structure)\n' +
            `- lib/features/presentation/bloc/${snakeEntity}_bloc.dart (WRONG - missing entity folder)\n` +
            `- lib/features/presentation/bloc/other_entity/ (WRONG - must use '${snakeEntity}' folder)\n\n` +
            'The state file defines the various states the BLoC can be in. The event file defines triggering events. The bloc file contains the BLoC class itself.\n' +
            'Dependencies are already setup. You only need to create the Dart files in the EXACT structure specified above.',
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'STATE FILE - MUST be placed at the exact path shown',
          requiredPath: result.state.requiredPath,
          fileName: result.state.name,
          content: result.state.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'EVENT FILE - MUST be placed at the exact path shown',
          requiredPath: result.event.requiredPath,
          fileName: result.event.name,
          content: result.event.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'BLOC FILE - MUST be placed at the exact path shown',
          requiredPath: result.bloc.requiredPath,
          fileName: result.bloc.name,
          content: result.bloc.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'FINAL REMINDER - File Placement Rules',
          criticalInstructions: [
            `The entity name is: '${it.entity}' (snake_case: '${snakeEntity}')`,
            `Create the EXACT folder structure: lib/features/presentation/bloc/${snakeEntity}/`,
            'Place ALL three files in this EXACT entity-specific folder',
            'Each BLoC gets its own folder named after the entity',
            'Do NOT use lib/presentation/bloc/ or any other simplified structure',
            `The folder structure is NON-NEGOTIABLE: lib/features/presentation/bloc/${snakeEntity}/`,
            'These paths are FINAL and CANNOT be changed',
          ],
          finalPaths: [
            result.state.requiredPath,
            result.event.requiredPath,
            result.bloc.requiredPath,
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

function generateState({ entity }: GenerateBlocRequest) {
  const entityPascal = pascalCase(entity);
  const entitySnake = snakeCase(entity);
  const entityLower = entity.toLowerCase();
  return `part of '${entitySnake}_bloc.dart';

@freezed
sealed class ${entityPascal}State with _$${entityPascal}State {
  const factory ${entityPascal}State.initial(
  ) = _Initial;
  
  const factory ${entityPascal}State.loading(
  ) = _Loading;
  
  const factory ${entityPascal}State.loaded({
    required List<${entityPascal}> ${entityLower}s,
    ${entityPascal}? selected${entityPascal},
  }) = _Loaded;
  
  const factory ${entityPascal}State.error({
    required String message,
    List<${entityPascal}>? ${entityLower}s,
  }) = _Error;
}\n`;
}

function generateEvent({ entity, operation }: GenerateBlocRequest) {
  const entityPascal = pascalCase(entity);
  const entitySnake = snakeCase(entity);
  const entityLower = entity.toLowerCase();
  let events = `part of '${entitySnake}_bloc.dart';

@freezed
sealed class ${entityPascal}Event with _$${entityPascal}Event {`;
  const factories = [];
  if (operation.has('read')) {
    factories.push(
      `  const factory ${entityPascal}Event.load${entityPascal}s() = Load${entityPascal}s;`
    );
    factories.push(
      `  const factory ${entityPascal}Event.load${entityPascal}ById(String id) = Load${entityPascal}ById;`
    );
  }
  if (operation.has('create')) {
    factories.push(
      `  const factory ${entityPascal}Event.create${entityPascal}(${entityPascal} ${entityLower}) = Create${entityPascal};`
    );
  }
  if (operation.has('update')) {
    factories.push(
      `  const factory ${entityPascal}Event.update${entityPascal}(${entityPascal} ${entityLower}) = Update${entityPascal};`
    );
  }
  if (operation.has('delete')) {
    factories.push(
      `  const factory ${entityPascal}Event.delete${entityPascal}(String id) = Delete${entityPascal};`
    );
  }
  events += '\n' + factories.join('\n') + '\n}\n';
  return events;
}

function generateBloc({ entity, feature, operation }: GenerateBlocRequest) {
  const entityPascal = pascalCase(entity);
  const entityLower = entity.toLowerCase();
  const entitySnake = snakeCase(entity);

  let imports = `import 'package:bloc/bloc.dart';
import 'package:freezed_annotation/freezed_annotation.dart';

part '${entitySnake}_event.dart';
part '${entitySnake}_state.dart';
part '${entitySnake}_bloc.freezed.dart';`;

  let bloc = `

class ${entityPascal}Bloc extends Bloc<${entityPascal}Event, ${entityPascal}State> {
  final ${entityPascal}Repository ${entityLower}Repository;

  ${entityPascal}Bloc({required this.${entityLower}Repository}) : super(const ${entityPascal}State.initial()) {`;
  if (operation.has('read')) {
    bloc += `
    on<Load${entityPascal}s>(_onLoad${entityPascal}s);
    on<Load${entityPascal}ById>(_onLoad${entityPascal}ById);`;
  }
  if (operation.has('create')) {
    bloc += `
    on<Create${entityPascal}>(_onCreate${entityPascal});`;
  }
  if (operation.has('update')) {
    bloc += `
    on<Update${entityPascal}>(_onUpdate${entityPascal});`;
  }
  if (operation.has('delete')) {
    bloc += `
    on<Delete${entityPascal}>(_onDelete${entityPascal});`;
  }
  bloc += `
  }`;
  if (operation.has('read')) {
    bloc += `

  Future<void> _onLoad${entityPascal}s(
    Load${entityPascal}s event,
    Emitter<${entityPascal}State> emit,
  ) async {
    emit(const ${entityPascal}State.loading());
    
    try {
      final ${entityLower}s = await ${entityLower}Repository.getAll();
      emit(${entityPascal}State.loaded(${entityLower}s: ${entityLower}s));
    } catch (error) {
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      emit(${entityPascal}State.error(
        message: error.toString(),
        ${entityLower}s: current${entityPascal}s,
      ));
    }
  }

  Future<void> _onLoad${entityPascal}ById(
    Load${entityPascal}ById event,
    Emitter<${entityPascal}State> emit,
  ) async {
    emit(const ${entityPascal}State.loading());
    
    try {
      final ${entityLower} = await ${entityLower}Repository.getById(event.id);
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      emit(${entityPascal}State.loaded(
        ${entityLower}s: current${entityPascal}s,
        selected${entityPascal}: ${entityLower},
      ));
    } catch (error) {
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      emit(${entityPascal}State.error(
        message: error.toString(),
        ${entityLower}s: current${entityPascal}s,
      ));
    }
  }`;
  }
  if (operation.has('create')) {
    bloc += `

  Future<void> _onCreate${entityPascal}(
    Create${entityPascal} event,
    Emitter<${entityPascal}State> emit,
  ) async {
    emit(const ${entityPascal}State.loading());
    
    try {
      final created${entityPascal} = await ${entityLower}Repository.create(event.${entityLower});
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      emit(${entityPascal}State.loaded(
        ${entityLower}s: [...current${entityPascal}s, created${entityPascal}],
        selected${entityPascal}: created${entityPascal},
      ));
    } catch (error) {
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      emit(${entityPascal}State.error(
        message: error.toString(),
        ${entityLower}s: current${entityPascal}s,
      ));
    }
  }`;
  }
  if (operation.has('update')) {
    bloc += `

  Future<void> _onUpdate${entityPascal}(
    Update${entityPascal} event,
    Emitter<${entityPascal}State> emit,
  ) async {
    emit(const ${entityPascal}State.loading());
    
    try {
      final updated${entityPascal} = await ${entityLower}Repository.update(event.${entityLower});
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      final updated${entityPascal}s = current${entityPascal}s
          .map((item) => item.id == updated${entityPascal}.id ? updated${entityPascal} : item)
          .toList();
      emit(${entityPascal}State.loaded(
        ${entityLower}s: updated${entityPascal}s,
        selected${entityPascal}: updated${entityPascal},
      ));
    } catch (error) {
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      emit(${entityPascal}State.error(
        message: error.toString(),
        ${entityLower}s: current${entityPascal}s,
      ));
    }
  }`;
  }
  if (operation.has('delete')) {
    bloc += `

  Future<void> _onDelete${entityPascal}(
    Delete${entityPascal} event,
    Emitter<${entityPascal}State> emit,
  ) async {
    emit(const ${entityPascal}State.loading());
    
    try {
      await ${entityLower}Repository.delete(event.id);
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      final filtered${entityPascal}s = current${entityPascal}s
          .where((item) => item.id != event.id)
          .toList();
      emit(${entityPascal}State.loaded(${entityLower}s: filtered${entityPascal}s));
    } catch (error) {
      final current${entityPascal}s = state.maybeWhen(
        loaded: (${entityLower}s, _) => ${entityLower}s,
        error: (_, ${entityLower}s) => ${entityLower}s ?? <${entityPascal}>[],
        orElse: () => <${entityPascal}>[],
      );
      emit(${entityPascal}State.error(
        message: error.toString(),
        ${entityLower}s: current${entityPascal}s,
      ));
    }
  }`;
  }
  bloc += `
}\n`;
  return imports + bloc;
}
