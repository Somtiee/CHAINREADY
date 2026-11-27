export interface CloudProject { id: string; name: string; description: string; network: "mainnet" | "testnet"; contractAddress: string | null; createdAt: string; updatedAt: string; reportCount: number; latestScore: number | null; }
export interface CloudReport { id: string; projectId: string; reportKind: string; score: number | null; report: unknown; createdAt: string; }

