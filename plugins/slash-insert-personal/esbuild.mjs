import { build } from "esbuild";

await build({
  entryPoints: ["src/main.ts"],
  outfile: "main.js",
  bundle: true,
  format: "cjs",
  target: "es2021",
  external: ["obsidian", "@codemirror/*", "@lezer/*"],
  loader: { ".svg": "text" },
  charset: "utf8",
  legalComments: "none",
  banner: { js: "// Built from src/main.ts with npm run build." }
});
