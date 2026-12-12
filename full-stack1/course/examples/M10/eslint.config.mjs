export default [{
  files: ["scripts/**/*.mjs", "test/support/**/*.mjs", "*.config.mjs"],
  languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: {
    console: "readonly", process: "readonly", URL: "readonly", fetch: "readonly", setTimeout: "readonly", clearTimeout: "readonly",
  } },
  rules: { "no-undef": "error", "no-unused-vars": "error", eqeqeq: ["error", "always"] },
}];
