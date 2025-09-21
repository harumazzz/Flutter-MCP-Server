import { folder } from '../../utils/icons.js';
import { logger } from '../../utils/logger.js';
import { FLUTTER_CLEAN_ARCH_DIRS as directories } from './constants.js';
import { CreateProjectRequest } from './schema/request.js';
import { CreateProjectResponse } from './schema/response.js';
import { serialize } from '../../utils/json.js';

export function execute({
  projectName,
}: CreateProjectRequest): CreateProjectResponse {
  const commands: Array<string> = [];
  commands.push(`flutter create --project-name ${projectName} ${projectName}`);
  commands.push(`cd ${projectName}`);
  directories.forEach(e => commands.push(`mkdir -p ${e}`));
  commands.push('flutter pub get');
  commands.push(
    'flutter pub add get_it go_router flutter_bloc equatable injectable freezed_annotation dart_either'
  );
  commands.push(
    'flutter pub add --dev build_runner freezed json_serializable go_router_builder injectable_generator'
  );
  const explanation = `These commands will first create a standard Flutter project, navigate into the new project folder, and then create all the necessary subdirectories for a clean architecture layout as specified. Finally, it installs essential dependencies for state management, dependency injection, routing, and code generation to set up a robust development environment.`;
  logger.info(`\nGenerated commands for project '${projectName}'.`);
  const result = {
    commands: commands,
    explanation: explanation,
    structure: tree(),
  };

  return {
    content: [
      {
        type: 'text',
        text: serialize({
          description: 'Explaination to the LLM',
          explanation,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'Please execute these commands in terminal',
          commands,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'The directory structure has been created',
          structure: result.structure,
        }),
      },
    ],
  };
}

export function tree(): string {
  const result = `
${folder('lib/')}
├── ${folder('app/', '# App-level entry point (e.g., main.dart), global widgets')}
├── ${folder('core/', '# Core logic, shared across the app')}
│   ├── ${folder('api/', '# Abstract API definitions, Dio setup, interceptors')}
│   ├── ${folder('di/', '# Dependency Injection setup (e.g., get_it)')}
│   ├── ${folder('navigation/', '# Router setup (GoRouter, AutoRoute)')}
│   ├── ${folder('theme/', '# AppTheme, colors, text styles')}
│   └── ${folder('utils/', '# Helpers, formatters, constants')}
├── ${folder('data/', '# Global data layer')}
│   ├── ${folder('models/', '# Global data models (e.g., user_model.dart)')}
│   └── ${folder('repositories/', '# Abstract repository interfaces')}
├── ${folder('domain/', '# Business logic layer (entities, use cases)')}
├── ${folder('features/', '# Shared features structure')}
│   └── ${folder('presentation/', '# UI Layer for all features')}
│       ├── ${folder('bloc/', '# BLoC files organized by entity (e.g., bloc/product_list/, bloc/user_auth/)')}
│       ├── ${folder('screens/', '# All screens for all features')}
│       └── ${folder('widgets/', '# Reusable widgets for all features')}
`;
  return result;
}
