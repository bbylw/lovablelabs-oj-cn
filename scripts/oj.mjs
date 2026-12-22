import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

function resolveOjBinary() {
  if (process.env.OJ_BIN && fs.existsSync(process.env.OJ_BIN)) {
    return process.env.OJ_BIN;
  }

  const probe = spawnSync("which", ["oj"], { encoding: "utf8" });
  if (probe.status === 0 && probe.stdout.trim()) {
    return probe.stdout.trim().split(/\r?\n/)[0];
  }

  const candidates = [
    path.join(os.homedir(), ".local", "bin", "oj"),
    path.join(os.homedir(), ".cargo", "bin", "oj"),
    "/opt/homebrew/bin/oj",
    "/usr/local/bin/oj",
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

const ojBin = resolveOjBinary();

if (!ojBin) {
  console.error("\n未检测到 `oj` CLI 二进制文件。请先通过以下任一方式安装最新版本：\n");
  console.error("  macOS / Linux (Homebrew):  brew install lovable-oj");
  console.error("  Cargo (crates.io):         cargo install oj --locked");
  console.error("  Arch Linux (AUR):          yay -S lovable-oj-bin");
  console.error("  Nix:                       nix run github:lovablelabs/oj -- dev");
  console.error("  GitHub Releases:           https://github.com/lovablelabs/oj/releases/latest\n");
  console.error("也可通过环境变量 OJ_BIN=/path/to/oj 指定可执行文件路径。\n");
  process.exit(1);
}

const child = spawn(ojBin, process.argv.slice(2), {
  stdio: "inherit",
  env: process.env,
});

child.on("error", (err) => {
  console.error(`启动 oj 失败 (${ojBin}):`, err.message);
  process.exit(1);
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
