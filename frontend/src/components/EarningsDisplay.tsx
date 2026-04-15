import { useState, useEffect, useRef } from "react";
import { Contract, ethers } from "ethers";

interface EarningsDisplayProps {
  readContract: Contract | null;
  account: string | null;
}

function RollingDigits({ value }: { value: string }) {
  const prevValue = useRef(value);
  const [digits, setDigits] = useState(value.split(""));

  useEffect(() => {
    if (value !== prevValue.current) {
      setDigits(value.split(""));
      prevValue.current = value;
    }
  }, [value]);

  return (
    <span className="earnings-value">
      {digits.map((char, i) => {
        const isDigit = /\d/.test(char);
        if (!isDigit) {
          return (
            <span key={`s-${i}`} className="digit-static">
              {char}
            </span>
          );
        }

        const digitVal = parseInt(char, 10);
        return (
          <span key={`d-${i}`} className="digit-roller">
            <span
              className="digit-roller-inner"
              style={{
                transform: `translateY(${-digitVal * 1.2}em)`,
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span key={n} className="digit-char">
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
      <span className="digit-static"> ETH</span>
    </span>
  );
}

export default function EarningsDisplay({
  readContract,
  account,
}: EarningsDisplayProps) {
  const [earnings, setEarnings] = useState("0.0000");

  useEffect(() => {
    const fetchEarnings = async () => {
      if (!readContract || !account) return;
      try {
        const earned = await readContract.totalEarnedByUser(account);
        const formatted = ethers.formatEther(earned);
        // Ensure at least 4 decimal places for visual consistency
        const num = parseFloat(formatted);
        setEarnings(num.toFixed(4));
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
      <RollingDigits value={earnings} />
    </div>
  );
}
