import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

// Resuelve el alias "@/" igual que tsconfig.json. Las pruebas no usan base de datos.
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
