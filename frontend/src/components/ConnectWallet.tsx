import { useState } from "react";

interface ConnectWalletProps {
  account: string | null;
  isConnected: boolean;
  connectWallet: () => Promise<void>;
  hasMetaMask: boolean;
}

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function ConnectWallet({
  account,
  isConnected,
  connectWallet,
  hasMetaMask,
}: ConnectWalletProps) {
  const [showCopied, setShowCopied] = useState(false);

  const handleCopy = () => {
    if (account) {
      navigator.clipboard.writeText(account);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 1500);
    }
  };

  if (isConnected && account) {
    return (
      <div className="copy-wrapper">
        <button
          onClick={handleCopy}
          className="wallet-address"
          title="Click to copy address"
        >
          <span className="wallet-dot" />
          {truncateAddress(account)}
        </button>
        {showCopied && <span className="copy-tooltip">COPIED!</span>}
      </div>
    );
  }

  return (
    <button
      onClick={hasMetaMask ? connectWallet : undefined}
      className="connect-btn"
      disabled={!hasMetaMask}
    >
      <span className="scan-line" />
      {hasMetaMask ? "CONNECT WALLET" : "NO WALLET"}
    </button>
  );
}
