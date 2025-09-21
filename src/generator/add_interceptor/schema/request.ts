export interface AddInterceptorRequest {
  hasDio: boolean;
  hasLogger: boolean;
  interceptors: {
    auth: boolean;
    logging: boolean;
    cache: boolean;
  };
}
