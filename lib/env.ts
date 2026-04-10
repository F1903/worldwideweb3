const DEFAULT_ARC_RPC_URL = "https://rpc.testnet.arc.network";

function isAddress(value: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(value);
}

const rawContractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS?.trim() ?? "";

export const contractAddress = isAddress(rawContractAddress)
  ? (rawContractAddress as `0x${string}`)
  : null;

export const arcRpcUrl = process.env.NEXT_PUBLIC_ARC_RPC_URL || DEFAULT_ARC_RPC_URL;
