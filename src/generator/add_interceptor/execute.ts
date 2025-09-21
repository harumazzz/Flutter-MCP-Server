import { serialize } from '../../utils/json.js';
import { AddInterceptorRequest } from './schema/request.js';
import { AddInterceptorResponse } from './schema/response.js';

export function execute(it: AddInterceptorRequest): AddInterceptorResponse {
  const commands: string[] = [];

  if (!it.hasDio) {
    commands.push('flutter pub add dio');
  }

  if (
    it.interceptors.cache &&
    !commands.some(cmd => cmd.includes('dio_cache_interceptor'))
  ) {
    commands.push('flutter pub add dio_cache_interceptor');
  }

  if (!it.hasLogger && it.interceptors.logging) {
    commands.push('flutter pub add logger');
  }

  const result: any = {
    commands: commands.length > 0 ? commands.join(' && ') : undefined,
  };

  const content: any[] = [];
  const interceptorPaths: string[] = [];
  if (it.interceptors.auth) {
    result.authInterceptor = {
      name: 'auth_interceptor.dart',
      content: authInterceptor(),
      requiredPath: 'lib/core/network/interceptors/auth_interceptor.dart',
    };
    interceptorPaths.push(result.authInterceptor.requiredPath);
  }

  if (it.interceptors.logging) {
    result.loggingInterceptor = {
      name: 'logging_interceptor.dart',
      content: loggingInterceptor(),
      requiredPath: 'lib/core/network/interceptors/logging_interceptor.dart',
    };
    interceptorPaths.push(result.loggingInterceptor.requiredPath);
  }

  if (it.interceptors.cache) {
    result.cacheInterceptor = {
      name: 'cache_interceptor.dart',
      content: cacheInterceptor(),
      requiredPath: 'lib/core/network/interceptors/cache_interceptor.dart',
    };
    interceptorPaths.push(result.cacheInterceptor.requiredPath);
  }
  content.push({
    type: 'text',
    text: serialize({
      description: 'CRITICAL PATH INSTRUCTIONS - READ FIRST',
      mandatory_paths: {
        interceptor_files: interceptorPaths,
      },
      critical_warning:
        'DO NOT create files anywhere else. These paths are ABSOLUTE and FINAL.',
      dependency_commands: result.commands,
      requested_interceptors: {
        auth: it.interceptors.auth,
        logging: it.interceptors.logging,
        cache: it.interceptors.cache,
      },
    }),
  });
  content.push({
    type: 'text',
    text: serialize({
      description: 'Explain to the LLM the generated Interceptor files',
      explanation:
        'CRITICAL: You MUST follow the EXACT folder structure below. DO NOT deviate from this structure.\n\n' +
        'The result contains Dio interceptor files for HTTP request/response handling.\n\n' +
        'MANDATORY FOLDER STRUCTURE:\n' +
        'lib/\n' +
        '  core/\n' +
        '    network/\n' +
        '      interceptors/\n' +
        '        auth_interceptor.dart      (if auth requested)\n' +
        '        logging_interceptor.dart   (if logging requested)\n' +
        '        cache_interceptor.dart     (if cache requested)\n\n' +
        'EXACT FILE PLACEMENT:\n' +
        'ALL interceptor files MUST be placed in: lib/core/network/interceptors/\n\n' +
        'CRITICAL RULES:\n' +
        '1. Use the EXACT path structure: lib/core/network/interceptors/\n' +
        '2. DO NOT create files in lib/interceptors/ - this is WRONG\n' +
        '3. DO NOT create files in lib/network/interceptors/ - this is WRONG\n' +
        '4. DO NOT create files in lib/data/interceptors/ - this is WRONG\n' +
        '5. The core/network/interceptors folder structure is NON-NEGOTIABLE\n\n' +
        'EXACT PATHS FOR THIS REQUEST:\n' +
        interceptorPaths.map(path => `- ${path}`).join('\n') +
        '\n\n' +
        'EXAMPLES OF WRONG PATHS (DO NOT USE):\n' +
        '- lib/interceptors/ (WRONG - missing core/network folders)\n' +
        '- lib/network/interceptors/ (WRONG - missing core folder)\n' +
        '- lib/data/interceptors/ (WRONG - should be core/network)\n' +
        '- lib/services/interceptors/ (WRONG - should be core/network)\n' +
        '- lib/infrastructure/interceptors/ (WRONG - should be core/network)\n\n' +
        'DEPENDENCY SETUP:\n' +
        (result.commands
          ? `First run these commands: ${result.commands}\n` +
            'This adds the required packages (dio, dio_cache_interceptor, logger) to pubspec.yaml\n\n'
          : 'All required dependencies are already available in the project.\n\n') +
        'INTERCEPTOR TYPES:\n' +
        (it.interceptors.auth
          ? '- AuthInterceptor: Handles authentication tokens and headers\n'
          : '') +
        (it.interceptors.logging
          ? '- LoggingInterceptor: Logs HTTP requests and responses for debugging\n'
          : '') +
        (it.interceptors.cache
          ? '- CacheInterceptor: Provides HTTP response caching capabilities\n'
          : '') +
        '\nAll interceptors extend Dio.Interceptor and can be added to your Dio instance.',
    }),
  });
  if (it.interceptors.auth) {
    content.push({
      type: 'text',
      text: serialize({
        description:
          'AUTH INTERCEPTOR - MUST be placed at the exact path shown',
        requiredPath: result.authInterceptor.requiredPath,
        fileName: result.authInterceptor.name,
        content: result.authInterceptor.content,
      }),
    });
  }

  if (it.interceptors.logging) {
    content.push({
      type: 'text',
      text: serialize({
        description:
          'LOGGING INTERCEPTOR - MUST be placed at the exact path shown',
        requiredPath: result.loggingInterceptor.requiredPath,
        fileName: result.loggingInterceptor.name,
        content: result.loggingInterceptor.content,
      }),
    });
  }

  if (it.interceptors.cache) {
    content.push({
      type: 'text',
      text: serialize({
        description:
          'CACHE INTERCEPTOR - MUST be placed at the exact path shown',
        requiredPath: result.cacheInterceptor.requiredPath,
        fileName: result.cacheInterceptor.name,
        content: result.cacheInterceptor.content,
      }),
    });
  }
  content.push({
    type: 'text',
    text: serialize({
      description: 'FINAL REMINDER - File Placement Rules',
      criticalInstructions: [
        'Create the EXACT folder structure: lib/core/network/interceptors/',
        `Place ${interceptorPaths.length} interceptor file(s) in this EXACT folder`,
        'Do NOT use lib/interceptors/, lib/network/interceptors/, or any other structure',
        'The folder structure is NON-NEGOTIABLE: lib/core/network/interceptors/',
        'These paths are FINAL and CANNOT be changed',
        result.commands
          ? `Run these commands first: ${result.commands}`
          : 'All dependencies already available',
        'These interceptors work with Dio HTTP client for request/response handling',
      ],
      finalPaths: interceptorPaths,
    }),
  });

  return {
    content,
  };
  return {
    content,
  };
}

function authInterceptor(): string {
  return `import 'package:dio/dio.dart';
// import 'package:injectable/injectable.dart';
// TODO: Please create a secure storage service and inject it
// import '../services/auth_storage_service.dart';

// @Injectable()
final class AuthInterceptor extends Interceptor {
  // const AuthInterceptor(this._authStorageService);

  // final IAuthStorageService _authStorageService;

  @override
  Future<void> onRequest(
    final RequestOptions options,
    final RequestInterceptorHandler handler,
  ) async {
    options.headers['Content-Type'] = 'application/json';
    options.headers['Accept'] = 'application/json';
    // final token = await _authStorageService.getToken();
    // if (token != null) {
    //   options.headers['Authorization'] = 'Bearer \$token';
    // }
    super.onRequest(options, handler);
  }

  @override
  Future<void> onError(
    final DioException err,
    final ErrorInterceptorHandler handler,
  ) async {
    var message = err.message;
    if (err.response != null && err.response?.data != null) {
      if (err.response!.data is Map<String, dynamic>) {
        final responseData = err.response!.data as Map<String, dynamic>;
        final hasMessage = responseData.containsKey('message');
        if (hasMessage && responseData['message'] is String) {
          final serverMessage = responseData['message'] as String;
          if (serverMessage.isNotEmpty) {
            message = serverMessage;
          }
        }
      }
    }
    handler.next(err.copyWith(message: message));
  }
}
`;
}

function loggingInterceptor(): string {
  return `import 'package:dio/dio.dart';
import 'package:injectable/injectable.dart';
import '../logger/app_logger.dart';

@Injectable()
class LoggingInterceptor extends Interceptor {
  const LoggingInterceptor(this._logger);

  final AppLogger _logger;

  @override
  Future<void> onRequest(
    final RequestOptions options,
    final RequestInterceptorHandler handler,
  ) async {
    _logger
      ..info('➡️ REQUEST[\${options.method}] => PATH: \${options.path}')
      ..debug('Headers: \${options.headers}')
      ..debug('Query: \${options.queryParameters}')
      ..debug('Body: \${options.data}');
    super.onRequest(options, handler);
  }

  @override
  Future<void> onResponse(
    final Response response,
    final ResponseInterceptorHandler handler,
  ) async {
    final path = response.requestOptions.path;
    _logger
      ..info('✅ RESPONSE[\${response.statusCode}] => PATH: \$path')
      ..debug('Data: \${response.data}');
    super.onResponse(response, handler);
  }

  @override
  Future<void> onError(
    final DioException err,
    final ErrorInterceptorHandler handler,
  ) async {
    final path = err.requestOptions.path;
    _logger
      ..error('⛔ ERROR[\${err.response?.statusCode}] => PATH: \$path')
      ..error('Message: \${err.message}')
      ..error('Data: \${err.response?.data}');
    super.onError(err, handler);
  }
}
`;
}

function cacheInterceptor(): string {
  return `import 'package:dio/dio.dart';
import 'package:dio_cache_interceptor/dio_cache_interceptor.dart';
import 'package:injectable/injectable.dart';

@Injectable()
DioCacheInterceptor cacheInterceptor() {
  final cacheOption = CacheOptions(
    store: MemCacheStore(),
    hitCacheOnErrorCodes: const [500],
    hitCacheOnNetworkFailure: true,
    maxStale: const Duration(days: 7),
  );
  return DioCacheInterceptor(options: cacheOption);
}
`;
}
