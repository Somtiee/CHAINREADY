import { isAddress } from "ethers";

const scopeArgument = process.argv.find((value) => value.startsWith("--scope="));
const scopeIndex = process.argv.indexOf("--scope");
const scope = scopeArgument?.split("=")[1] ?? (scopeIndex >= 0 ? process.argv[scopeIndex + 1] : "read-only");
if (scope !== "read-only" && scope !== "cloud" && scope !== "full") {
  throw new Error("Use --scope read-only, --scope cloud, or --scope full.");
}

const errors = [];
const warnings = [];
const value = (name) => process.env[name]?.trim() ?? "";
const siteUrl = value("NEXT_PUBLIC_SITE_URL");
const mainnetRpc = value("NEXT_PUBLIC_QIE_MAINNET_RPC_URL") || "https://rpc1mainnet.qie.digital";
const registry = value("NEXT_PUBLIC_CHAINREADY_REGISTRY_MAINNET_ADDRESS");
const supabaseUrl = value("SUPABASE_URL");
const supabaseSecret = value("SUPABASE_SECRET_KEY") || value("SUPABASE_SERVICE_ROLE_KEY");
const rateLimitHashSecret = value("RATE_LIMIT_HASH_SECRET");

if (!siteUrl) errors.push("NEXT_PUBLIC_SITE_URL is required for production.");
else {
  try {
    const parsed = new URL(siteUrl);
    if (parsed.protocol !== "https:") errors.push("NEXT_PUBLIC_SITE_URL must use HTTPS.");
  } catch {
    errors.push("NEXT_PUBLIC_SITE_URL must be a valid absolute URL.");
  }
}
try {
  const parsedRpc = new URL(mainnetRpc);
  if (parsedRpc.protocol !== "https:") errors.push("The production QIE Mainnet RPC must use HTTPS.");
} catch {
  errors.push("NEXT_PUBLIC_QIE_MAINNET_RPC_URL must be a valid absolute URL when set.");
}
if (value("NEXT_PUBLIC_CHAINREADY_PAYMENT_MODE")) errors.push("Production payment mode must remain unset.");
for (const name of Object.keys(process.env)) {
  if (name.startsWith("NEXT_PUBLIC_") && /(SECRET|PRIVATE|DEPLOYER|SEED|PASSWORD|TOKEN$|KEY$)/i.test(name)) {
    errors.push(`${name} looks secret-bearing and must not be exposed to the browser.`);
  }
}

if (scope === "read-only") {
  if (registry) errors.push("The read-only beta must not configure a Mainnet registry address.");
  if (supabaseUrl || supabaseSecret || rateLimitHashSecret) errors.push("The read-only beta must leave Supabase and shared-rate-limit secrets unset.");
  warnings.push("Wallet persistence, registry publication, public indexing, and payments remain disabled in this scope.");
} else {
  if (scope === "cloud" && registry) errors.push("Cloud-only scope must leave the Mainnet registry address unset.");
  if (scope === "full" && (!registry || !isAddress(registry))) errors.push("Full scope requires a valid NEXT_PUBLIC_CHAINREADY_REGISTRY_MAINNET_ADDRESS.");
  if (!supabaseUrl || !supabaseSecret) errors.push("Full scope requires both server-only Supabase URL and secret.");
  if (rateLimitHashSecret.length < 32) errors.push("Full scope requires a server-only RATE_LIMIT_HASH_SECRET of at least 32 characters.");
  warnings.push("This check validates configuration shape only; it does not replace RLS tests, wallet end-to-end checks, or the release gate.");
}

console.log(`ChainReady production preflight: ${scope}`);
for (const warning of warnings) console.log(`WARN: ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`);
  process.exitCode = 1;
} else {
  console.log("PASS: environment satisfies this scope's fail-closed configuration rules.");
}
