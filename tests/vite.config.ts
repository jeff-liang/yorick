import { defineConfig } from "vite";

// Tome and libram use extensionless imports that need Vite's resolver.
export default defineConfig({
  ssr: { noExternal: ["kolmafia", "tome-kolmafia-lib", "libram"] },
});
