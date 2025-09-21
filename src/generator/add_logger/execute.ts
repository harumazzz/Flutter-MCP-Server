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
    },
    devLogger: {
      name: 'dev_logger.dart',
      content: devLogger(),
    },
    prodLogger: {
      name: 'prod_logger.dart',
      content: prodLogger(),
    },
  };

  return {
    content: [
      {
        type: 'text',
        text: serialize(result.appLogger),
      },
      {
        type: 'text',
        text: serialize(result.devLogger),
      },
      {
        type: 'text',
        text: serialize(result.prodLogger),
      },
      {
        type: 'text',
        text: serialize({
          description: 'Please execute these commands in terminal',
          commands: result.commands,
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
