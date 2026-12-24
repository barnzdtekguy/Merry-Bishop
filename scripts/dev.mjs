import { spawnSync } from "node:child_process";

delete process.env.npm_lifecycle_event;
delete process.env.npm_lifecycle_script;

const executable = process.platform === "win32" ? "vercel.cmd" : "vercel";
const result = spawnSync(executable, ["dev"], {
  stdio: "inherit",
  shell: true,
  env: process.env,
});

process.exit(result.status ?? 1);
