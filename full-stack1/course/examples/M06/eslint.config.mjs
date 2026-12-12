export default [
  {
    files: ["src/**/*.mjs", "test/**/*.mjs", "*.config.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { console: "readonly", fetch: "readonly" },
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": "error",
      eqeqeq: ["error", "always"],
    },
  },
];
