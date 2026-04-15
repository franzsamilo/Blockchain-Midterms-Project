import { useMemo } from "react";
import { Contract, BrowserProvider, JsonRpcSigner } from "ethers";
import ABI from "@/abi/TipPost.json";

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "";

export function useContract(
  provider: BrowserProvider | null,
  signer: JsonRpcSigner | null
) {
  const readContract = useMemo(() => {
    if (!provider || !CONTRACT_ADDRESS) return null;
    return new Contract(CONTRACT_ADDRESS, ABI, provider);
  }, [provider]);

  const writeContract = useMemo(() => {
    if (!signer || !CONTRACT_ADDRESS) return null;
    return new Contract(CONTRACT_ADDRESS, ABI, signer);
  }, [signer]);

  return { readContract, writeContract, contractAddress: CONTRACT_ADDRESS };
}
