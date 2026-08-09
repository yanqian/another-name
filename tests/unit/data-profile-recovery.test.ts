import { execFile } from "node:child_process";
import { chmod, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { promisify } from "node:util";

import { afterEach, describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);
const temporaryDirectories: string[] = [];
const recoveryScript = new URL(
  "../../scripts/recover-application-database.sh",
  import.meta.url,
);

async function runRecovery(profile: string) {
  const directory = await mkdtemp(join(tmpdir(), "another-name-profile-"));
  temporaryDirectories.push(directory);
  const commandLog = join(directory, "npm.log");
  const npmStub = join(directory, "npm");
  await writeFile(
    npmStub,
    '#!/usr/bin/env bash\nprintf "%s\\n" "$*" >> "$COMMAND_LOG"\n',
  );
  await chmod(npmStub, 0o755);

  try {
    const result = await execFileAsync("bash", [recoveryScript.pathname], {
      env: {
        ...process.env,
        APP_DATA_PROFILE: profile,
        COMMAND_LOG: commandLog,
        PATH: `${directory}${delimiter}${process.env.PATH ?? ""}`,
      },
    });
    return {
      ...result,
      commands: (await readFile(commandLog, "utf8")).trim().split("\n"),
    };
  } catch (error) {
    const commands = await readFile(commandLog, "utf8").catch(() => "");
    return {
      error: error as Error & { code?: number; stderr?: string },
      commands: commands ? commands.trim().split("\n") : [],
    };
  }
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("application data profile recovery", () => {
  it("migrates and loads fictional records only for the demo profile", async () => {
    const result = await runRecovery("demo");

    expect(result).not.toHaveProperty("error");
    expect(result.commands).toEqual([
      "run db:generate",
      "run db:migrate",
      "run db:seed:demo",
    ]);
  });

  it("migrates the real database without invoking fictional seeds", async () => {
    const result = await runRecovery("real");

    expect(result).not.toHaveProperty("error");
    expect(result.commands).toEqual(["run db:generate", "run db:migrate"]);
    expect("stdout" in result ? result.stdout : "").toContain(
      "fictional demo place names are not loaded",
    );
  });

  it("fails closed before database commands for an unknown profile", async () => {
    const result = await runRecovery("production");
    const errorOutput =
      "error" in result && result.error ? result.error.stderr : "";

    expect(result).toHaveProperty("error");
    expect(result.commands).toEqual([]);
    expect(errorOutput).toContain(
      "APP_DATA_PROFILE must be either 'demo' or 'real'",
    );
  });
});
