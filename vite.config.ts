export default {
  base: "/radica/",
  server: {
    fs: {
      deny: [
        "**/Radica_41/**","**/Radica_Fase_4_Visual/**","**/*.bundle",".env",
        ".env.*",
        "**/.local/**",
        "**/output/**",
        "**/.git/**",
        "**/*.pem",
        "**/*.key",
      ],
    },
  },
};
