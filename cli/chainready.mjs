#!/usr/bin/env node
import { runCommand, EXIT } from "./core.mjs";
try { const result = await runCommand(process.argv.slice(2)); process.stdout.write(`${JSON.stringify(result.output, null, 2)}\n`); process.exitCode = result.exitCode; }
catch (error) { process.stderr.write(`ChainReady: ${error instanceof Error ? error.message : "Command failed."}\n`); process.exitCode = EXIT.UNAVAILABLE_OR_USAGE; }
