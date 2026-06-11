import next from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier";

/** @type {import("eslint").Linter.Config[]} */
const config = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "generated/**",
      "coverage/**",
      "dist/**",
      "next-env.d.ts"
    ]
  },
  ...next,
  // Keep ESLint focused on correctness; formatting is owned by Prettier.
  prettier
];

export default config;
