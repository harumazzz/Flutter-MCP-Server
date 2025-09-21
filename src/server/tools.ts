import { addInterceptorTool } from '../generator/add_interceptor/function.js';
import { addLoggerTool } from '../generator/add_logger/function.js';
import { createFlutterProjectTool } from '../generator/create_project/function.js';
import { generateBlocTool } from '../generator/generate_bloc/function.js';
import { generateModelTool } from '../generator/generate_model/function.js';
import { generateRepositoryTool } from '../generator/generate_repository/function.js';

export const tools = [
  createFlutterProjectTool,
  generateBlocTool,
  generateModelTool,
  generateRepositoryTool,
  addLoggerTool,
  addInterceptorTool,
];
