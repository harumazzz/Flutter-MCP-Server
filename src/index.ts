import run from './server/server.js';
import { logger } from './utils/logger.js';

async function main(): Promise<void> {
  try {
    await run();
  } catch (error) {
    logger.error('❌ Failed to generate code:', error);
    process.exit(1);
  }
}
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  logger.error(`Unhandled Rejection at: ${promise}`, `reason: ${reason}`);
  process.exit(1);
});
main().catch(error => {
  logger.error('Application failed to start:', error);
  process.exit(1);
});
