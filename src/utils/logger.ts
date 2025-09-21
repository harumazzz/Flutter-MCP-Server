import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, stack, ...meta }) => {
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  const msg = stack || message;
  return `[${timestamp}] [${level.toUpperCase()}] ${msg}${metaStr}`;
});

const loggerInstance = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(errors({ stack: true }), timestamp(), logFormat),
  transports: [
    new winston.transports.Console({
      format: combine(colorize({ all: true })),
      stderrLevels: ['error', 'warn', 'info', 'debug', 'verbose', 'silly'],
    }),
  ],
});

export const logger = {
  info: (message: string, data?: any) => {
    if (data !== undefined) {
      loggerInstance.info(message, data);
    } else {
      loggerInstance.info(message);
    }
  },
  warn: (message: string, data?: any) => {
    if (data !== undefined) {
      loggerInstance.warn(message, data);
    } else {
      loggerInstance.warn(message);
    }
  },
  error: (message: string | Error, data?: any) => {
    if (message instanceof Error) {
      loggerInstance.error(message);
    } else if (data !== undefined) {
      loggerInstance.error(message, data);
    } else {
      loggerInstance.error(message);
    }
  },
  debug: (message: string, data?: any) => {
    if (process.env.NODE_ENV !== 'production') {
      if (data !== undefined) {
        loggerInstance.debug(message, data);
      } else {
        loggerInstance.debug(message);
      }
    }
  },
};

export type Logger = typeof logger;
