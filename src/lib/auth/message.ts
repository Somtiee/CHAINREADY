import { getAddress, isAddress } from "viem";

export interface SignInChallenge {
  address: string;
  chainId: number;
  nonce: string;
  issuedAt: string;
  expiresAt: string;
  domain: string;
  uri: string;
}

export function createSignInMessage(input: SignInChallenge) {
  if (!isAddress(input.address)) throw new Error("Invalid wallet address.");
  return `${input.domain} wants you to sign in to ChainReady with your QIE wallet:\n${getAddress(input.address)}\n\nThis signature authenticates your dashboard. It does not authorize a transaction or spend funds.\n\nURI: ${input.uri}\nVersion: 1\nChain ID: ${input.chainId}\nNonce: ${input.nonce}\nIssued At: ${input.issuedAt}\nExpiration Time: ${input.expiresAt}`;
}

