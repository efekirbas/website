import { defineConfig, globalIgnores } from "eslint/config";
import nextConfig from "eslint-config-next";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextConfig,
  prettier,
  globalIgnores([".next/**", ".next-dev/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
