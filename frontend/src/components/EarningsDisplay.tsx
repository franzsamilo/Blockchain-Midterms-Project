import { useState, useEffect } from "react";
import { Contract, ethers } from "ethers";

interface EarningsDisplayProps {
  readContract: Contract | null;
  account: string | null;
}

export default function EarningsDisplay({
  readContract,
  account,
}: EarningsDisplayProps) {
  const [earnings, setEarnings] = useState("0");

  useEffect(() => {
    const fetchEarnings = async () => {
      if (!readContract || !account) return;
      try {
        const earned = await readContract.totalEarnedByUser(account);
        setEarnings(ethers.formatEther(earned));
      } catch (error) {
        console.error("Failed to fetch earnings:", error);
      }
    };

    fetchEarnings();

    if (!readContract) return;

    const handlePostLiked = () => {
      fetchEarnings();
    };

    readContract.on("PostLiked", handlePostLiked);

    return () => {
      readContract.removeAllListeners("PostLiked");
    };
  }, [readContract, account]);

  if (!account) return null;

  return (
    <div className="earnings-display">
      <span className="earnings-label">EARNED</span>
      <span className="earnings-value">{earnings} ETH</span>
    </div>
  );
}
