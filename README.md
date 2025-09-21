# Flutter MCP Server

A Model Context Protocol (MCP) server for generating Flutter code components, built with TypeScript and Node.js. This server provides AI assistants with tools to generate Flutter project structures, BLoC patterns, models, repositories, and development utilities.

## 🚀 Features

- **MCP Integration**: Full Model Context Protocol server implementation for seamless AI assistant integration
- **Flutter Project Creation**: Generate complete Flutter project structures with best practices
- **BLoC Pattern Generation**: Create BLoC state management components (Bloc, State, Event classes)
- **Model Generation**: Generate Dart model classes with Freezed annotations and JSON serialization
- **Repository Pattern**: Create repository interfaces and implementations following clean architecture
- **Development Utilities**: Add logging and HTTP interceptors to Flutter projects
- **TypeScript**: Full TypeScript support with strict type checking
- **Development Tools**: ESLint, Prettier, and Jest configured out of the box

## 📋 Prerequisites

- Node.js (>= 18.0.0)
- npm or yarn

## 🛠️ Installation

1. Clone the repository:

```bash
git clone https://github.com/harumazzz/Flutter-MCP-Server.git
cd flutter_mcp
```

2. Install dependencies:

```bash
npm install
```

3. Build the project:

```bash
npm run build
```

## 🎯 Usage

### Running the MCP Server

Start the MCP server for AI assistant integration:

```bash
npm start
```

### Development Mode

Start the development server with hot reload:

```bash
npm run dev
```

### MCP Inspector

Test the MCP server tools using the Model Context Protocol inspector:

```bash
npm run mcp
```

### Available MCP Tools

The server provides the following tools for AI assistants:

1. **createFlutterProject** - Generate a complete Flutter project structure
2. **generateModelCommands** - Create Dart models with Freezed annotations
3. **generateBlocCommands** - Generate BLoC pattern components (Bloc, State, Event)
4. **generateRepositoryCommands** - Create repository interfaces and implementations
5. **addLoggerCommands** - Add logging utilities to Flutter projects
6. **addInterceptorCommands** - Add HTTP interceptors for API communication

### Code Quality

Format code with Prettier:

```bash
npm run format
```

Lint code with ESLint:

```bash
npm run lint
npm run lint:fix
```

Run tests:

```bash
npm test
```

## 📝 Examples

### Using with AI Assistants

This MCP server is designed to work with AI assistants that support the Model Context Protocol. Here are some example requests you can make:

**Generate a Flutter project:**

```
Create a new Flutter project called "my_app" with clean architecture
```

**Generate a data model:**

```
Generate a User model with fields: id (int), name (String), email (String), age (int?)
```

**Generate BLoC components:**

```
Create a BLoC for authentication with login, logout, and refresh token events
```

**Generate a repository:**

```
Create a UserRepository for the authentication feature with CRUD operations
```

### Manual Tool Usage

For development and testing, you can also use the tools programmatically:

```typescript
import { generateModelTool } from './src/generator/generate_model/function.js';

// Example: Generate a User model
const result = await generateModelTool.execute(
  {
    entity: 'User',
    feature: 'authentication',
    fields: [
      { name: 'id', type: 'int', isRequired: true },
      { name: 'name', type: 'String', isRequired: true },
      { name: 'email', type: 'String', isRequired: true },
      { name: 'age', type: 'int?', isRequired: false },
    ],
    modelType: ['request', 'response'],
  },
  {}
);
```

## 📂 Project Structure

```
flutter_mcp/
├── src/
│   ├── generator/
│   │   ├── add_interceptor/         # HTTP interceptor generation
│   │   │   ├── execute.ts
│   │   │   ├── function.ts
│   │   │   └── schema/
│   │   ├── add_logger/              # Logger utility generation
│   │   │   ├── execute.ts
│   │   │   ├── function.ts
│   │   │   └── schema/
│   │   ├── create_project/          # Flutter project creation
│   │   │   ├── command.ts
│   │   │   ├── constants.ts
│   │   │   ├── function.ts
│   │   │   └── schema/
│   │   ├── generate_bloc/           # BLoC pattern generation
│   │   │   ├── execute.ts
│   │   │   ├── function.ts
│   │   │   └── schema/
│   │   ├── generate_model/          # Dart model generation
│   │   │   ├── execute.ts
│   │   │   ├── function.ts
│   │   │   └── schema/
│   │   └── generate_repository/     # Repository pattern generation
│   │       ├── execute.ts
│   │       ├── function.ts
│   │       └── schema/
│   ├── server/
│   │   ├── server.ts               # MCP server implementation
│   │   ├── tools.ts                # Tool registration
│   │   └── schema/
│   │       └── tool.ts             # Tool schema definitions
│   ├── utils/
│   │   ├── icons.ts                # Icon utilities
│   │   ├── json.ts                 # JSON utilities
│   │   └── logger.ts               # Logging utilities
│   └── index.ts                    # Application entry point
├── dist/                           # Compiled JavaScript output
├── .eslintrc.js                    # ESLint configuration
├── .prettierrc                     # Prettier configuration
├── jest.config.js                  # Jest testing configuration
├── nodemon.json                    # Nodemon configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Package dependencies and scripts
└── README.md                       # This file
```

## 🔧 Available Scripts

| Script             | Description                              |
| ------------------ | ---------------------------------------- |
| `npm run build`    | Compile TypeScript to JavaScript         |
| `npm start`        | Run the MCP server                       |
| `npm run dev`      | Start development server with hot reload |
| `npm run mcp`      | Run MCP inspector for testing tools      |
| `npm run clean`    | Remove the dist directory                |
| `npm run lint`     | Run ESLint                               |
| `npm run lint:fix` | Run ESLint with auto-fix                 |
| `npm run format`   | Format code with Prettier                |
| `npm test`         | Run Jest tests                           |

## 🧪 Testing

The project includes Jest for testing. Test files should be placed in:

- `src/**/*.test.ts`
- `src/**/*.spec.ts`
- `src/**/__tests__/**/*.ts`

Run tests with:

```bash
npm test
```

## 📦 Dependencies

### Production Dependencies

- **@modelcontextprotocol/sdk**: Model Context Protocol SDK for server implementation
- **chalk**: Terminal string styling for better console output
- **change-case**: String case conversion utilities
- **log-symbols**: Colored symbols for log output
- **winston**: Advanced logging library

### Development Dependencies

- **TypeScript**: Static type checking and modern JavaScript features
- **ts-node**: Execute TypeScript directly in development
- **nodemon**: Development server with hot reload
- **ESLint**: Code linting and style enforcement
- **Prettier**: Code formatting
- **Jest**: Testing framework
- **@types/node**: Node.js type definitions
- **rimraf**: Cross-platform directory removal

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Adding New Tools

To add a new MCP tool:

1. Create a new directory under `src/generator/your_tool_name/`
2. Implement the tool function with proper schema validation
3. Add the execute logic
4. Register the tool in `src/server/tools.ts`
5. Add tests for your tool functionality

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Issues

If you encounter any issues or have suggestions for improvements, please [open an issue](https://github.com/harumazzz/Flutter-MCP-Server/issues).

## 📈 Roadmap

- [ ] Add Flutter widget generation tools
- [ ] Implement custom theme generation
- [ ] Add CLI interface for standalone usage
- [ ] Support for Flutter navigation route generation
- [ ] Integration with popular Flutter packages (Riverpod, GetX)
- [ ] Add code analysis and refactoring tools
- [ ] Support for multi-platform Flutter projects (Web, Desktop)

## 🔗 Related Projects

- [Model Context Protocol](https://modelcontextprotocol.io/) - The protocol this server implements
- [Flutter](https://flutter.dev/) - The UI toolkit this server generates code for
- [BLoC Pattern](https://bloclibrary.dev/) - State management pattern supported by this server
