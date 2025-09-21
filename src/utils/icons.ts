import chalk from 'chalk';
import logSymbols from 'log-symbols';

export function folder(name: string, comment = '') {
  return `${logSymbols.info} ${chalk.blue.bold(name)} ${chalk.gray(comment)}`;
}

export function file(name: string, comment = '') {
  return `${logSymbols.success} ${chalk.green(name)} ${chalk.gray(comment)}`;
}
