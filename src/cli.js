const { spawn } = require("node:child_process");

const IMAGE_NAME = "mammals-at-work/voice-4-llms";

function printHelp() {
  console.log(`voice-4-llms

Usage:
  npx @mammals-at-work/voice-4-llms run [options]

Commands:
  run              Pull the Docker image and run it ephemerally
  help             Show this help message

Examples:
  npx @mammals-at-work/voice-4-llms run --text "a text" --cache
  npx @mammals-at-work/voice-4-llms run -- --input file.wav
`);
}

function quoteArg(value) {
  if (/[\s"]/u.test(value)) {
    return `"${value.replace(/"/gu, '\\"')}"`;
  }

  return value;
}

function formatCommand(command, args) {
  return [command, ...args.map(quoteArg)].join(" ");
}

function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "inherit",
      shell: false,
      ...options
    });

    child.on("error", (error) => {
      if (error.code === "ENOENT") {
        reject(new Error(`Required command not found: ${command}`));
        return;
      }

      reject(error);
    });

    child.on("close", (code) => {
      resolve(code ?? 1);
    });
  });
}

function splitRunArgs(argv) {
  const separatorIndex = argv.indexOf("--");

  if (separatorIndex === -1) {
    return argv;
  }

  return argv.slice(0, separatorIndex).concat(argv.slice(separatorIndex + 1));
}

function buildDockerArgs(userArgs) {
  return ["run", "--rm", IMAGE_NAME, ...userArgs];
}

function printDockerFailure(stage) {
  console.error(`Docker ${stage} failed. Confirm Docker is installed, available in PATH, and that the daemon is running.`);
}

async function handleRun(argv) {
  const forwardedArgs = splitRunArgs(argv);

  if (forwardedArgs.length === 0) {
    throw new Error("Missing arguments for `run`. Example: npx @mammals-at-work/voice-4-llms run --text \"a text\" --cache");
  }

  const pullArgs = ["pull", IMAGE_NAME];
  const dockerArgs = buildDockerArgs(forwardedArgs);

  console.log(`Pulling Docker image: ${IMAGE_NAME}`);
  let exitCode = await runCommand("docker", pullArgs);
  if (exitCode !== 0) {
    printDockerFailure("pull");
    return exitCode;
  }

  console.log(`Running: ${formatCommand("docker", dockerArgs)}`);
  exitCode = await runCommand("docker", dockerArgs);
  if (exitCode !== 0) {
    printDockerFailure("run");
  }

  return exitCode;
}

async function runCli(argv) {
  const [command, ...rest] = argv;

  if (!command || command === "help" || command === "--help" || command === "-h") {
    printHelp();
    return 0;
  }

  if (command === "run") {
    try {
      return await handleRun(rest);
    } catch (error) {
      if (error.message === "Required command not found: docker") {
        throw new Error("Docker CLI not found. Install Docker and ensure `docker` is available in PATH.");
      }

      throw error;
    }
  }

  throw new Error(`Unknown command: ${command}`);
}

module.exports = {
  IMAGE_NAME,
  buildDockerArgs,
  formatCommand,
  runCli,
  splitRunArgs
};