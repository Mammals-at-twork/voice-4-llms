const assert = require("node:assert/strict");

const {
  IMAGE_NAME,
  buildDockerArgs,
  formatCommand,
  splitRunArgs
} = require("../src/cli");

assert.deepEqual(buildDockerArgs(["--text", "hello", "--cache"]), [
  "run",
  "--rm",
  IMAGE_NAME,
  "--text",
  "hello",
  "--cache"
]);

assert.deepEqual(splitRunArgs(["--", "--text", "hello"]), ["--text", "hello"]);
assert.deepEqual(splitRunArgs(["--text", "hello", "--cache"]), ["--text", "hello", "--cache"]);

assert.equal(
  formatCommand("docker", ["run", "--rm", IMAGE_NAME, "--text", "hello world"]),
  `docker run --rm ${IMAGE_NAME} --text "hello world"`
);

console.log("CLI tests passed");