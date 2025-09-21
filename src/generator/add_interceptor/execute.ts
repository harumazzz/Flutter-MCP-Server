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

  if (it.interceptors.auth) {
    result.authInterceptor = {
      name: 'auth_interceptor.dart',
      content: authInterceptor(),
    };
    content.push({
      type: 'text',
      text: serialize(result.authInterceptor),
    });
  }

  if (it.interceptors.logging) {
    result.loggingInterceptor = {
      name: 'logging_interceptor.dart',
      content: loggingInterceptor(),
    };
    content.push({
      type: 'text',
      text: serialize(result.loggingInterceptor),
    });
  }

  if (it.interceptors.cache) {
    result.cacheInterceptor = {
      name: 'cache_interceptor.dart',
      content: cacheInterceptor(),
    };
    content.push({
      type: 'text',
      text: serialize(result.cacheInterceptor),
    });
  }

  if (result.commands) {
    content.push({
      type: 'text',
      text: serialize({
        description: 'Please execute these commands in terminal',
        commands: result.commands,
      }),
    });
  }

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
