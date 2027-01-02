import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["index.js", "sequelize.js", "models/**", "utils/**"],
    },
  },
});
