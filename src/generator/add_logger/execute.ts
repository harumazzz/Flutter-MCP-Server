import { serialize } from '../../utils/json.js';
import { AddLoggerRequest } from './schema/request.js';
import { AddLoggerResponse } from './schema/response.js';

export function execute(it: AddLoggerRequest): AddLoggerResponse {
  let command = '';
  if (!it.hasLogger) {
    command = 'flutter pub add logger';
  }
  const result = {
    commands: command || undefined,
    appLogger: {
      name: 'app_logger.dart',
      content: appLogger(),
      requiredPath: 'lib/core/logger/app_logger.dart',
    },
    devLogger: {
      name: 'dev_logger.dart',
      content: devLogger(),
      requiredPath: 'lib/core/logger/dev_logger.dart',
    },
    prodLogger: {
      name: 'prod_logger.dart',
      content: prodLogger(),
      requiredPath: 'lib/core/logger/prod_logger.dart',
    },
  };

  return {
    content: [
      {
        type: 'text',
        text: serialize({
          description: 'CRITICAL PATH INSTRUCTIONS - READ FIRST',
          mandatory_paths: {
            app_logger_file: result.appLogger.requiredPath,
            dev_logger_file: result.devLogger.requiredPath,
            prod_logger_file: result.prodLogger.requiredPath,
          },
          critical_warning:
            'DO NOT create files anywhere else. These paths are ABSOLUTE and FINAL.',
          dependency_command: result.commands,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'Explain to the LLM the generated Logger files',
          explanation:
            'CRITICAL: You MUST follow the EXACT folder structure below. DO NOT deviate from this structure.\n\n' +
            'The result contains 3 logger files: an abstract logger interface and two implementations (development and production).\n\n' +
            'MANDATORY FOLDER STRUCTURE:\n' +
            'lib/\n' +
            '  core/\n' +
            '    logger/\n' +
            '      app_logger.dart      (Abstract interface)\n' +
            '      dev_logger.dart      (Development implementation)\n' +
            '      prod_logger.dart     (Production implementation)\n\n' +
            'EXACT FILE PLACEMENT:\n' +
            'ALL logger files MUST be placed in: lib/core/logger/\n\n' +
            'CRITICAL RULES:\n' +
            '1. Use the EXACT path structure: lib/core/logger/\n' +
            '2. DO NOT create files in lib/logger/ - this is WRONG\n' +
            '3. DO NOT create files in lib/utils/logger/ - this is WRONG\n' +
            '4. DO NOT create simplified folder structures\n' +
            '5. The core/logger folder structure is NON-NEGOTIABLE\n\n' +
            'EXACT PATHS FOR THIS REQUEST:\n' +
            `- ${result.appLogger.requiredPath}\n` +
            `- ${result.devLogger.requiredPath}\n` +
            `- ${result.prodLogger.requiredPath}\n\n` +
            'EXAMPLES OF WRONG PATHS (DO NOT USE):\n' +
            '- lib/logger/ (WRONG - missing core folder)\n' +
            '- lib/utils/logger/ (WRONG - should be core, not utils)\n' +
            '- lib/services/logger/ (WRONG - should be core, not services)\n' +
            '- lib/infrastructure/logger/ (WRONG - should be core)\n\n' +
            'DEPENDENCY SETUP:\n' +
            (result.commands
              ? `First run this command: ${result.commands}\n` +
                'This adds the logger package dependency to pubspec.yaml\n\n'
              : 'Logger dependency is already available in the project.\n\n') +
            'The logger system uses dependency injection with @Injectable annotations.\n' +
            'The AppLogger is the abstract interface that both implementations follow.\n' +
            'DevelopmentLogger provides detailed logging for development.\n' +
            'ProductionLogger has optimized logging for production (no debug logs).',
        }),
      },
      {
        type: 'text',
        text: serialize({
          description:
            'APP LOGGER INTERFACE - MUST be placed at the exact path shown',
          requiredPath: result.appLogger.requiredPath,
          fileName: result.appLogger.name,
          content: result.appLogger.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description:
            'DEVELOPMENT LOGGER - MUST be placed at the exact path shown',
          requiredPath: result.devLogger.requiredPath,
          fileName: result.devLogger.name,
          content: result.devLogger.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description:
            'PRODUCTION LOGGER - MUST be placed at the exact path shown',
          requiredPath: result.prodLogger.requiredPath,
          fileName: result.prodLogger.name,
          content: result.prodLogger.content,
        }),
      },
      {
        type: 'text',
        text: serialize({
          description: 'FINAL REMINDER - File Placement Rules',
          criticalInstructions: [
            'Create the EXACT folder structure: lib/core/logger/',
            'Place ALL three logger files in this EXACT folder',
            'Do NOT use lib/logger/, lib/utils/logger/, or any other structure',
            'The folder structure is NON-NEGOTIABLE: lib/core/logger/',
            'These paths are FINAL and CANNOT be changed',
            result.commands
              ? `Run this command first: ${result.commands}`
              : 'Logger dependency already available',
            'AppLogger is the abstract interface, dev_logger and prod_logger are implementations',
          ],
          finalPaths: [
            result.appLogger.requiredPath,
            result.devLogger.requiredPath,
            result.prodLogger.requiredPath,
          ],
        }),
      },
    ],
  };
}

function appLogger(): string {
  return `abstract class AppLogger {
  /// Logs an informational message.
  ///
  /// Typically used for logging events that are part of the normal operation
  /// of the application.
  void info(final String message);

  /// Logs a debug message.
  ///
  /// Used for detailed information useful during development and debugging.
  /// These messages might be suppressed in production environments.
  void debug(final dynamic message);

  /// Logs an error message.
  ///
  /// Optionally includes an [error] object and a [stackTrace].
  /// Used for reporting unexpected errors or exceptions that occur
  /// during application execution.
  void error(
    final dynamic message, [
    final dynamic error,
    final StackTrace? stackTrace,
  ]);
}\n`;
}

function devLogger(): string {
  return `import 'package:injectable/injectable.dart';
import 'package:logger/logger.dart' as log_package;
import 'app_logger.dart';

@Injectable(as: AppLogger)
@dev
final class DevelopmentLogger implements AppLogger {

  DevelopmentLogger()
    : _logger = log_package.Logger(
        printer: log_package.PrettyPrinter(),
      );

  final log_package.Logger _logger;

  @override
  Future<void> info(final String message) async {
    _logger.i(message);
  }

  @override
  Future<void> debug(final dynamic message) async {
    _logger.d(message);
  }

  @override
  Future<void> error(
    final dynamic message, [
    final dynamic error,
    final StackTrace? stackTrace,
  ]) async {
    _logger.e(message, error: error, stackTrace: stackTrace);
  }
}\n
`;
}

function prodLogger(): string {
  return `import 'package:injectable/injectable.dart';
import 'package:logger/logger.dart' as log_package;
import 'app_logger.dart';

@Injectable(as: AppLogger)
@prod
final class ProductionLogger implements AppLogger {
  ProductionLogger()
    : _logger = log_package.Logger(
        printer: log_package.PrettyPrinter(
          colors: false,
          printEmojis: false,
        ),
      );

  final log_package.Logger _logger;

  @override
  Future<void> info(final String message) async {
    _logger.i(message);
  }

  @override
  Future<void> debug(final dynamic message) async {
    // No-op for production
  }

  @override
  Future<void> error(
    final dynamic message, [
    final dynamic error,
    final StackTrace? stackTrace,
  ]) async {
    _logger.w(message, error: error);
  }
}\n`;
}
