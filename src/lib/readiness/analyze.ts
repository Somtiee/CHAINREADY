import type { QieNetworkId } from "@/lib/qie";
import {
  ANALYZER_NAME,
  ANALYZER_VERSION,
  REPORT_DISCLAIMER,
  REPORT_SCHEMA_VERSION,
  type AnalyzerOptions,
  type CheckCategory,
  type ReadinessCheck,
  type ReadinessReport,
  type Severity,
  type SourceEvidence,
} from "./types";
import { scoreChecks } from "./score";

interface FunctionInfo {
  name: string;
  signature: string;
  body: string;
  startLine: number;
  isView: boolean;
  isExternal: boolean;
  isAdminCandidate: boolean;
  isProtected: boolean;
}

interface RuleContext {
  source: string;
  code: string;
  lines: string[];
  codeLines: string[];
  functions: FunctionInfo[];
}

type RuleStatus = "pass" | "warn" | "fail" | "info" | "na";

interface RuleOutcome {
  status: RuleStatus;
  summary: string;
  detail?: string;
  recommendation?: string;
  evidence?: SourceEvidence;
}

interface RuleDefinition {
  id: string;
  title: string;
  category: CheckCategory;
  severity: Severity;
  weight: number;
  evaluate: (context: RuleContext) => RuleOutcome;
}

const ADMIN_FUNCTION_PATTERN =
  /^(set[A-Z_]|update[A-Z_]|mint|burn|pause|unpause|upgrade|sweep|rescue|withdrawAll|emergency|transferOwnership|renounceOwnership)/;

const ACCESS_CONTROL_PATTERN =
  /Ownable|AccessControl|onlyOwner|onlyRole|onlyAdmin|hasRole|msg\.sender\s*(==|!=)|requiresAuth|authorized/i;

const REENTRANCY_GUARD_PATTERN =
  /nonReentrant|ReentrancyGuard|_status\s*=|_locked\s*=|locked\s*=/;

export function stripComments(source: string) {
  let output = "";
  let index = 0;
  let state: "normal" | "line" | "block" | "single" | "double" = "normal";

  while (index < source.length) {
    const character = source[index];
    const next = source[index + 1];

    if (state === "normal") {
      if (character === "/" && next === "/") {
        state = "line";
        output += "  ";
        index += 2;
        continue;
      }
      if (character === "/" && next === "*") {
        state = "block";
        output += "  ";
        index += 2;
        continue;
      }
      if (character === "'") {
        state = "single";
        output += character;
        index += 1;
        continue;
      }
      if (character === '"') {
        state = "double";
        output += character;
        index += 1;
        continue;
      }
      output += character;
      index += 1;
      continue;
    }

    if (state === "line") {
      if (character === "\n") {
        state = "normal";
        output += "\n";
      } else {
        output += " ";
      }
      index += 1;
      continue;
    }

    if (state === "block") {
      if (character === "*" && next === "/") {
        state = "normal";
        output += "  ";
        index += 2;
      } else {
        output += character === "\n" ? "\n" : " ";
        index += 1;
      }
      continue;
    }

    if (character === "\\") {
      output += character + (source[index + 1] ?? "");
      index += 2;
      continue;
    }

    output += character;
    if (
      (state === "single" && character === "'") ||
      (state === "double" && character === '"')
    ) {
      state = "normal";
    }
    index += 1;
  }

  return output;
}

function lineAt(source: string, index: number) {
  return source.slice(0, index).split("\n").length;
}

function findMatchingBrace(source: string, openingIndex: number) {
  let depth = 1;
  let index = openingIndex + 1;
  let state: "normal" | "line" | "block" | "single" | "double" = "normal";

  while (index < source.length) {
    const character = source[index];
    const next = source[index + 1];

    if (state === "normal") {
      if (character === "/" && next === "/") {
        state = "line";
        index += 2;
        continue;
      }
      if (character === "/" && next === "*") {
        state = "block";
        index += 2;
        continue;
      }
      if (character === "'") {
        state = "single";
        index += 1;
        continue;
      }
      if (character === '"') {
        state = "double";
        index += 1;
        continue;
      }
      if (character === "{") depth += 1;
      if (character === "}") {
        depth -= 1;
        if (depth === 0) return index;
      }
      index += 1;
      continue;
    }

    if (state === "line") {
      if (character === "\n") state = "normal";
      index += 1;
      continue;
    }

    if (state === "block") {
      if (character === "*" && next === "/") {
        state = "normal";
        index += 2;
      } else {
        index += 1;
      }
      continue;
    }

    if (character === "\\") {
      index += 2;
      continue;
    }

    if (
      (state === "single" && character === "'") ||
      (state === "double" && character === '"')
    ) {
      state = "normal";
    }
    index += 1;
  }

  return -1;
}

export function extractFunctions(code: string): FunctionInfo[] {
  const functions: FunctionInfo[] = [];
  const headerPattern =
    /\b(function\s+([A-Za-z_$][\w$]*)|constructor|receive|fallback)\s*\(/g;

  for (const match of code.matchAll(headerPattern)) {
    if (match.index === undefined) continue;

    let cursor = match.index + match[0].length;
    while (cursor < code.length && code[cursor] !== "{" && code[cursor] !== ";") {
      cursor += 1;
    }

    if (code[cursor] !== "{") continue;

    const closingIndex = findMatchingBrace(code, cursor);
    if (closingIndex === -1) continue;

    const name = match[2] ?? match[1].split(/\s+/)[0];
    const signature = code.slice(match.index, cursor).replace(/\s+/g, " ");
    const body = code.slice(cursor + 1, closingIndex);
    const isView = /\b(view|pure)\b/.test(signature);
    const isInternal = /\b(internal|private)\b/.test(signature);
    const isExternal = !isInternal;
    const hasAccessModifier =
      /onlyOwner|onlyRole|onlyAdmin|requiresAuth|\bauth\b/i.test(signature);
    const checksSender = /msg\.sender\s*(==|!=)/.test(body) || /require\(\s*msg\.sender/.test(body);

    functions.push({
      name,
      signature,
      body,
      startLine: lineAt(code, match.index),
      isView,
      isExternal,
      isAdminCandidate:
        isExternal && !isView && ADMIN_FUNCTION_PATTERN.test(name),
      isProtected: hasAccessModifier || checksSender,
    });
  }

  return functions;
}

function findEvidence(context: RuleContext, pattern: RegExp): SourceEvidence | undefined {
  for (let index = 0; index < context.codeLines.length; index += 1) {
    if (pattern.test(context.codeLines[index])) {
      return {
        line: index + 1,
        snippet: context.lines[index]?.trim().slice(0, 220) ?? "",
      };
    }
  }
  return undefined;
}

function pass(summary: string, detail?: string): RuleOutcome {
  return { status: "pass", summary, detail };
}

function info(summary: string, detail?: string, evidence?: SourceEvidence): RuleOutcome {
  return { status: "info", summary, detail, evidence };
}

const RULES: RuleDefinition[] = [
  {
    id: "embedded-secrets",
    title: "Embedded secrets",
    category: "security",
    severity: "critical",
    weight: 5,
    evaluate(context) {
      const evidence =
        findEvidence(
          context,
          /(?:private|secret|deployer)[_\s-]?key\s*[:=]\s*["']?(?:0x)?[a-fA-F0-9]{32,}/i,
        ) ??
        findEvidence(
          context,
          /mnemonic\s*[:=]\s*["'][a-z]+(?:\s+[a-z]+){11,}["']/i,
        );

      if (evidence) {
        return {
          status: "fail",
          summary: "Potential private key or mnemonic material is embedded in source.",
          detail:
            "Source files are frequently committed, shared, and pasted into tools. Treat this as compromised until proven otherwise.",
          recommendation:
            "Remove the value, rotate the credential, and load secrets from a local environment variable or secret manager.",
          evidence,
        };
      }

      return pass("No embedded key material detected.");
    },
  },
  {
    id: "tx-origin",
    title: "tx.origin authorization",
    category: "security",
    severity: "high",
    weight: 5,
    evaluate(context) {
      const evidence = findEvidence(context, /tx\.origin/);
      if (evidence) {
        return {
          status: "fail",
          summary: "Authorization uses tx.origin.",
          detail:
            "tx.origin can be controlled by an intermediate contract, enabling phishing-style authorization bypasses.",
          recommendation:
            "Use msg.sender with an ownership or role check. If tx.origin is used for a deliberate anti-contract guard, document and test it explicitly.",
          evidence,
        };
      }
      return pass("No tx.origin usage detected.");
    },
  },
  {
    id: "selfdestruct",
    title: "Destructive opcode",
    category: "security",
    severity: "high",
    weight: 4,
    evaluate(context) {
      const evidence = findEvidence(context, /\b(selfdestruct|suicide)\s*\(/);
      if (evidence) {
        return {
          status: "fail",
          summary: "Contract can self-destruct.",
          detail:
            "Destructive opcodes permanently remove code and can strand integrations that expect the contract to remain available.",
          recommendation:
            "Remove selfdestruct unless the lifecycle is intentional. If it must remain, gate it with strong access control and a documented recovery plan.",
          evidence,
        };
      }
      return pass("No selfdestruct or suicide usage detected.");
    },
  },
  {
    id: "delegatecall",
    title: "Delegatecall surface",
    category: "security",
    severity: "high",
    weight: 4,
    evaluate(context) {
      const evidence = findEvidence(context, /\.delegatecall\s*\(/);
      if (evidence) {
        return {
          status: "warn",
          summary: "Delegatecall detected. Confirm the target and storage layout.",
          detail:
            "Delegatecall executes another contract's code in this contract's storage context. A malicious or upgraded target can take full control.",
          recommendation:
            "Use a reviewed proxy standard, verify upgrade authority, and test storage layout changes across every version.",
          evidence,
        };
      }
      return pass("No delegatecall usage detected.");
    },
  },
  {
    id: "external-call-reentrancy",
    title: "External call reentrancy",
    category: "security",
    severity: "high",
    weight: 4,
    evaluate(context) {
      const evidence = findEvidence(context, /\.(call|send)\s*[({]/);
      if (!evidence) {
        return pass("No low-level external value calls detected.");
      }

      if (REENTRANCY_GUARD_PATTERN.test(context.code)) {
        return pass(
          "External value calls detected; an explicit reentrancy guard is present.",
        );
      }

      return {
        status: "warn",
        summary: "External value call found without an obvious reentrancy guard.",
        detail:
          "A receiver can re-enter this contract during a value transfer. Static analysis cannot prove exploitability, but the call ordering deserves review.",
        recommendation:
          "Apply checks-effects-interactions, add a nonReentrant guard where appropriate, and test reentrant receiver contracts.",
        evidence,
      };
    },
  },
  {
    id: "low-level-call",
    title: "Low-level call handling",
    category: "security",
    severity: "medium",
    weight: 3,
    evaluate(context) {
      const evidence = findEvidence(context, /\.call\s*[({]/);
      if (!evidence) return pass("No low-level call usage detected.");

      const capturesResult = /\(\s*bool\s+[A-Za-z_$][\w$]*\s*,/.test(context.code);
      const checksResult =
        /require\(\s*[A-Za-z_$][\w$]*\s*,/.test(context.code) ||
        /if\s*\(\s*!\s*[A-Za-z_$][\w$]*\s*\)/.test(context.code);

      if (capturesResult && checksResult) {
        return pass("Low-level call return values appear to be checked.");
      }

      return {
        status: "warn",
        summary: "Low-level call may ignore its success value.",
        detail:
          "Low-level calls return a boolean instead of reverting automatically. Ignoring it can make failed transfers look successful.",
        recommendation:
          "Capture the boolean result and revert with a custom error when it is false.",
        evidence,
      };
    },
  },
  {
    id: "assembly",
    title: "Inline assembly",
    category: "security",
    severity: "medium",
    weight: 2,
    evaluate(context) {
      const evidence = findEvidence(context, /\bassembly\s*\{/);
      if (evidence) {
        return {
          status: "warn",
          summary: "Inline assembly bypasses Solidity safety checks.",
          detail:
            "Assembly is sometimes necessary, but memory, overflow, and storage assumptions must be reviewed manually.",
          recommendation:
            "Document the invariants, keep blocks small, and add focused tests around every assembly path.",
          evidence,
        };
      }
      return pass("No inline assembly detected.");
    },
  },
  {
    id: "ecrecover",
    title: "Signature recovery checks",
    category: "security",
    severity: "medium",
    weight: 2,
    evaluate(context) {
      const functionWithRecovery = context.functions.find((fn) =>
        /\becrecover\s*\(/.test(fn.body),
      );
      if (!functionWithRecovery) return pass("No ecrecover usage detected.");

      if (/address\(0\)/.test(functionWithRecovery.body)) {
        return pass("ecrecover result appears to be checked against address(0).");
      }

      return {
        status: "warn",
        summary: "ecrecover result is not obviously checked for address(0).",
        detail:
          "Invalid signatures can recover the zero address. Accepting that value can create unintended authorization paths.",
        recommendation:
          "Reject address(0), bind the digest to a domain separator and nonce, and test malformed signatures.",
        evidence: {
          line: functionWithRecovery.startLine,
          snippet: functionWithRecovery.signature.slice(0, 220),
        },
      };
    },
  },
  {
    id: "weak-randomness",
    title: "On-chain randomness",
    category: "security",
    severity: "high",
    weight: 3,
    evaluate(context) {
      const blockhashEvidence = findEvidence(context, /\bblockhash\s*\(/);
      const timestampEvidence = findEvidence(
        context,
        /keccak256\s*\([^;]{0,200}block\.(timestamp|number|difficulty|prevrandao)/,
      );
      const evidence = blockhashEvidence ?? timestampEvidence;

      if (evidence) {
        return {
          status: "warn",
          summary: "Block data appears to be used as a randomness source.",
          detail:
            "Validators and block producers can influence block-level values. This is not a safe source for high-value randomness.",
          recommendation:
            "Use a commit-reveal scheme or a verifiable randomness oracle for security-sensitive outcomes.",
          evidence,
        };
      }
      return pass("No obvious on-chain randomness pattern detected.");
    },
  },
  {
    id: "timestamp-dependence",
    title: "Timestamp-dependent logic",
    category: "security",
    severity: "low",
    weight: 1,
    evaluate(context) {
      const evidence = findEvidence(context, /\bblock\.timestamp\b|\bnow\b/);
      if (evidence) {
        return {
          status: "warn",
          summary: "Logic depends on block timestamps.",
          detail:
            "Timestamps can drift by seconds and be influenced by block production. That is usually acceptable for deadlines but risky for precise payouts.",
          recommendation:
            "Use generous tolerances, avoid exact equality, and document every timestamp assumption.",
          evidence,
        };
      }
      return pass("No block.timestamp dependency detected.");
    },
  },
  {
    id: "transfer-send",
    title: "Gas-limited transfers",
    category: "security",
    severity: "low",
    weight: 1,
    evaluate(context) {
      const evidence = findEvidence(context, /\.(transfer|send)\s*\(/);
      if (evidence) {
        return {
          status: "warn",
          summary: "Gas-limited transfer or send usage detected.",
          detail:
            "A fixed gas stipend can fail for smart-contract recipients and has been the source of locked funds.",
          recommendation:
            "Prefer call with a reentrancy guard, or document why a gas-limited transfer is safe for every recipient.",
          evidence,
        };
      }
      return pass("No gas-limited transfer or send usage detected.");
    },
  },
  {
    id: "access-control",
    title: "Privileged function access",
    category: "access",
    severity: "high",
    weight: 5,
    evaluate(context) {
      const adminFunctions = context.functions.filter(
        (fn) => fn.isAdminCandidate,
      );
      if (adminFunctions.length === 0) {
        return {
          status: "na",
          summary: "No privileged functions detected.",
        };
      }

      const hasAccessControl = ACCESS_CONTROL_PATTERN.test(context.code);
      const unprotected = adminFunctions.filter((fn) => !fn.isProtected);

      if (!hasAccessControl) {
        const first = adminFunctions[0];
        return {
          status: "fail",
          summary: "Privileged functions have no visible access control.",
          detail: `Detected ${adminFunctions.length} administrative function${
            adminFunctions.length === 1 ? "" : "s"
          }, but no ownership, role, or msg.sender check in the contract.`,
          recommendation:
            "Restrict each administrative function with an ownership or role modifier, and test unauthorized callers.",
          evidence: {
            line: first.startLine,
            snippet: first.signature.slice(0, 220),
          },
        };
      }

      if (unprotected.length > 0) {
        const first = unprotected[0];
        return {
          status: "warn",
          summary: `${unprotected.length} privileged function${
            unprotected.length === 1 ? "" : "s"
          } may be callable by anyone.`,
          detail:
            "The contract has access-control primitives, but these administrative functions do not visibly use them.",
          recommendation:
            "Add an explicit modifier or msg.sender check to every privileged function, or document why it must be public.",
          evidence: {
            line: first.startLine,
            snippet: first.signature.slice(0, 220),
          },
        };
      }

      return pass(
        `All ${adminFunctions.length} detected privileged function${
          adminFunctions.length === 1 ? "" : "s"
        } have a visible access check.`,
      );
    },
  },
  {
    id: "setter-events",
    title: "Administrative events",
    category: "code-quality",
    severity: "low",
    weight: 2,
    evaluate(context) {
      const setters = context.functions.filter(
        (fn) =>
          fn.isExternal &&
          !fn.isView &&
          /^(set|update|pause|unpause|upgrade)/.test(fn.name) &&
          /(^|[^=!<>])=(?!=)/.test(fn.body),
      );

      const unlogged = setters.find((fn) => !/\bemit\s+/.test(fn.body));
      if (unlogged) {
        return {
          status: "warn",
          summary: "A state-changing setter does not emit an event.",
          detail:
            "Events make administrative changes observable to users, indexers, and monitoring tools.",
          recommendation:
            "Emit an event with the previous and next value for every privileged state change.",
          evidence: {
            line: unlogged.startLine,
            snippet: unlogged.signature.slice(0, 220),
          },
        };
      }

      if (!/\bevent\s+[A-Za-z_$][\w$]*\s*\(/.test(context.code)) {
        return {
          status: "warn",
          summary: "No events are declared in this contract.",
          detail:
            "Without events, off-chain systems cannot reliably reconstruct important state changes.",
          recommendation:
            "Add events for deposits, withdrawals, ownership changes, and configuration updates.",
        };
      }

      return pass("State-changing functions and events look consistent.");
    },
  },
  {
    id: "spdx-license",
    title: "SPDX license",
    category: "deployment",
    severity: "low",
    weight: 1,
    evaluate(context) {
      if (/SPDX-License-Identifier/.test(context.source)) {
        return pass("SPDX license identifier found.");
      }
      return {
        status: "warn",
        summary: "No SPDX license identifier found.",
        detail:
          "Missing SPDX metadata produces compiler warnings and can complicate source verification and reuse.",
        recommendation:
          "Add an SPDX-License-Identifier comment to the top of each source file.",
      };
    },
  },
  {
    id: "pragma",
    title: "Compiler pragma",
    category: "deployment",
    severity: "high",
    weight: 3,
    evaluate(context) {
      const pragma = context.source.match(/pragma\s+solidity\s+([^;]+);/);
      if (!pragma) {
        return {
          status: "fail",
          summary: "No Solidity pragma found.",
          detail: "The source cannot be compiled reliably without a compiler directive.",
          recommendation:
            "Add an explicit pragma, ideally a pinned version that matches your Hardhat or Foundry configuration.",
        };
      }
      return pass(`Pragma detected: ${pragma[1].trim()}.`);
    },
  },
  {
    id: "floating-pragma",
    title: "Floating pragma",
    category: "deployment",
    severity: "low",
    weight: 2,
    evaluate(context) {
      const pragma = context.source.match(/pragma\s+solidity\s+([^;]+);/);
      if (!pragma) return { status: "na", summary: "No pragma to evaluate." };

      const version = pragma[1].trim();
      if (/[\^~><]|\s-\s/.test(version)) {
        return {
          status: "warn",
          summary: "Compiler version is not pinned.",
          detail:
            "A floating pragma can compile with a different compiler than the one you tested, changing code generation or warnings.",
          recommendation:
            "Pin the compiler version in source and in your build configuration.",
          evidence: {
            line: context.lines.findIndex((line) => /pragma\s+solidity/.test(line)) + 1,
            snippet: pragma[0].slice(0, 220),
          },
        };
      }
      return pass("Compiler version is pinned.");
    },
  },
  {
    id: "compiler-modern",
    title: "Modern compiler baseline",
    category: "deployment",
    severity: "medium",
    weight: 2,
    evaluate(context) {
      const pragma = context.source.match(/pragma\s+solidity\s+([^;]+);/);
      if (!pragma) return { status: "na", summary: "No pragma to evaluate." };

      const versionMatch = pragma[1].match(/(\d+)\.(\d+)\.(\d+)/);
      if (!versionMatch) {
        return {
          status: "warn",
          summary: "Could not parse the compiler version.",
          detail: "Review the pragma manually before deployment.",
        };
      }

      const [major, minor, patch] = versionMatch.slice(1).map(Number);
      const version = major * 1_000_000 + minor * 1_000 + patch;
      const baseline = 0 * 1_000_000 + 8 * 1_000 + 20;

      if (version < baseline) {
        return {
          status: "warn",
          summary: `Compiler ${versionMatch[0]} is older than 0.8.20.`,
          detail:
            "QIE tooling and current Solidity releases are well-tested on modern 0.8.x compilers. Older versions miss fixes and optimizations.",
          recommendation:
            "Upgrade to a pinned 0.8.20+ compiler, rebuild, and rerun your test suite.",
        };
      }

      return pass(`Compiler ${versionMatch[0]} meets the 0.8.20 baseline.`);
    },
  },
  {
    id: "debug-imports",
    title: "Debug imports",
    category: "deployment",
    severity: "high",
    weight: 4,
    evaluate(context) {
      const evidence = findEvidence(
        context,
        /hardhat\/console\.sol|console\.sol|console2\.sol/,
      );
      if (evidence) {
        return {
          status: "fail",
          summary: "Debug console import found.",
          detail:
            "Hardhat console imports add gas and can expose internal execution details if left in production code.",
          recommendation:
            "Remove debug imports and logging before the production build.",
          evidence,
        };
      }
      return pass("No debug console imports detected.");
    },
  },
  {
    id: "initializer",
    title: "Initializer protection",
    category: "upgradeability",
    severity: "high",
    weight: 3,
    evaluate(context) {
      const isUpgradeable =
        /Initializable|UUPSUpgradeable|ERC1967|TransparentUpgradeableProxy|upgradeTo/.test(
          context.code,
        );
      if (!isUpgradeable) {
        return { status: "na", summary: "No upgradeable pattern detected." };
      }

      const initializer = context.functions.find((fn) =>
        /^(initialize|init)$/.test(fn.name),
      );
      if (!initializer) {
        return {
          status: "warn",
          summary: "Upgradeable pattern detected without an initialize function.",
          detail:
            "Confirm how initial state is set and whether the implementation contract can be initialized by an attacker.",
          recommendation:
            "Follow the reviewed initializer pattern for your proxy library and test initialization end to end.",
        };
      }

      if (!/\binitializer\b/.test(initializer.signature)) {
        return {
          status: "fail",
          summary: "Initializer function is missing the initializer modifier.",
          detail:
            "An unprotected initialize function can be called repeatedly or by an attacker to take ownership.",
          recommendation:
            "Add the initializer modifier and disable initializers on the implementation contract.",
          evidence: {
            line: initializer.startLine,
            snippet: initializer.signature.slice(0, 220),
          },
        };
      }

      return pass("Initializer modifier detected.");
    },
  },
  {
    id: "disable-initializers",
    title: "Implementation lock",
    category: "upgradeability",
    severity: "medium",
    weight: 2,
    evaluate(context) {
      const isUpgradeable =
        /Initializable|UUPSUpgradeable|ERC1967|TransparentUpgradeableProxy|upgradeTo/.test(
          context.code,
        );
      if (!isUpgradeable) {
        return { status: "na", summary: "No upgradeable pattern detected." };
      }

      if (!/_disableInitializers\s*\(/.test(context.code)) {
        return {
          status: "warn",
          summary: "_disableInitializers() was not detected.",
          detail:
            "The implementation contract behind a proxy may remain initializable unless it is explicitly locked.",
          recommendation:
            "Call _disableInitializers() in the implementation constructor and test that direct initialization reverts.",
        };
      }

      return pass("_disableInitializers() detected.");
    },
  },
  {
    id: "unchecked-blocks",
    title: "Unchecked arithmetic",
    category: "code-quality",
    severity: "info",
    weight: 0,
    evaluate(context) {
      const evidence = findEvidence(context, /\bunchecked\s*\{/);
      if (evidence) {
        return info(
          "Unchecked arithmetic block found.",
          "Confirm the invariants that make overflow impossible in this block.",
          evidence,
        );
      }
      return { status: "na", summary: "No unchecked arithmetic blocks detected." };
    },
  },
  {
    id: "custom-errors",
    title: "Revert style",
    category: "code-quality",
    severity: "info",
    weight: 0,
    evaluate(context) {
      const evidence = findEvidence(context, /require\([^;]+,\s*["']/);
      if (evidence) {
        return info(
          "String-based require messages found.",
          "Custom errors can reduce bytecode size and gas. This is a style choice, not a readiness blocker.",
          evidence,
        );
      }
      return { status: "na", summary: "No string-based require messages detected." };
    },
  },
  {
    id: "hardcoded-addresses",
    title: "Hardcoded addresses",
    category: "code-quality",
    severity: "info",
    weight: 0,
    evaluate(context) {
      const evidence = findEvidence(context, /\b0x[a-fA-F0-9]{40}\b/);
      if (evidence) {
        return info(
          "Hardcoded address literal found.",
          "Confirm the address belongs to the target network and is intentional. Chain-specific constants are easy to miss.",
          evidence,
        );
      }
      return { status: "na", summary: "No hardcoded address literals detected." };
    },
  },
  {
    id: "pause-control",
    title: "Emergency stop",
    category: "code-quality",
    severity: "info",
    weight: 0,
    evaluate(context) {
      if (/whenNotPaused|Pausable|\bpaused\s*=|pause\s*\(/.test(context.code)) {
        return info(
          "A pause mechanism is present.",
          "Verify that the pause authority is appropriately constrained and tested.",
        );
      }
      return info(
        "No pause mechanism detected.",
        "An emergency stop is not mandatory, but it can limit blast radius for value-bearing contracts.",
      );
    },
  },
  {
    id: "constructor",
    title: "Deployment initializer",
    category: "deployment",
    severity: "info",
    weight: 0,
    evaluate(context) {
      const hasConstructor = context.functions.some(
        (fn) => fn.name === "constructor",
      );
      const hasInitializer = context.functions.some((fn) =>
        /^(initialize|init)$/.test(fn.name),
      );

      if (hasConstructor) {
        return info(
          "Constructor detected.",
          "Confirm constructor arguments and ownership assignment before deploying.",
        );
      }
      if (hasInitializer) {
        return info(
          "Initializer function detected.",
          "Confirm initialization is atomic and protected by the proxy deployment flow.",
        );
      }
      return info(
        "No constructor or initializer detected.",
        "The contract starts with default state. Confirm that this is intentional.",
      );
    },
  },
  {
    id: "todo-comments",
    title: "Open implementation notes",
    category: "code-quality",
    severity: "info",
    weight: 0,
    evaluate(context) {
      const evidence = findEvidence(context, /\b(TODO|FIXME|HACK)\b/);
      if (evidence) {
        return info(
          "TODO or FIXME comment found.",
          "Resolve open implementation notes before a production deployment.",
          evidence,
        );
      }
      return { status: "na", summary: "No TODO or FIXME comments detected." };
    },
  },
];

function buildCheck(rule: RuleDefinition, outcome: RuleOutcome): ReadinessCheck | null {
  if (outcome.status === "na") return null;

  return {
    id: rule.id,
    title: rule.title,
    category: rule.category,
    severity: rule.severity,
    weight: rule.weight,
    status: outcome.status,
    summary: outcome.summary,
    detail: outcome.detail ?? outcome.summary,
    recommendation: outcome.recommendation,
    evidence: outcome.evidence,
  };
}

function createReportId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `rep_${crypto.randomUUID()}`;
  }
  return `rep_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeContractName(value: string) {
  const trimmed = value.trim();
  return (trimmed || "Contract.sol").slice(0, 96);
}

export function analyzeSource(source: string, options: AnalyzerOptions): ReadinessReport {
  const code = stripComments(source);
  const context: RuleContext = {
    source,
    code,
    lines: source.split(/\r\n|\r|\n/),
    codeLines: code.split(/\r\n|\r|\n/),
    functions: extractFunctions(code),
  };

  const checks: ReadinessCheck[] = [];
  for (const rule of RULES) {
    const check = buildCheck(rule, rule.evaluate(context));
    if (check) checks.push(check);
  }

  const { score, grade, summary, categories } = scoreChecks(checks);

  return {
    schemaVersion: REPORT_SCHEMA_VERSION,
    id: options.id ?? createReportId(),
    createdAt: (options.now ?? new Date()).toISOString(),
    network: options.network satisfies QieNetworkId,
    contractName: normalizeContractName(options.contractName),
    score,
    grade,
    summary,
    categories,
    checks,
    sourceStats: {
      lines: source.length === 0 ? 0 : context.lines.length,
      characters: source.length,
    },
    analyzer: {
      name: ANALYZER_NAME,
      version: ANALYZER_VERSION,
      mode: "static-source",
    },
    sourceHash: "",
    reportHash: "",
    disclaimer: REPORT_DISCLAIMER,
  };
}

export function getFindings(checks: ReadinessCheck[]) {
  return checks.filter((check) => check.status === "fail" || check.status === "warn");
}
