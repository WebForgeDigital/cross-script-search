# Browser and runtime compatibility

The package targets ES2022.

The CI matrix includes Node.js 22, 24 and 26.

Package smoke tests cover:

- External ESM consumers.
- External CommonJS consumers.
- TypeScript NodeNext declarations.
- Chromium.
- Firefox.
- WebKit.

The release preparation CI run passed.

A local macOS Firefox profile-directory launch error was observed.
Firefox testing is performed in Linux CI.

Physical mobile device compatibility has not been independently tested.
