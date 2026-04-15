interface ConnectWalletProps {
  account: string | null;
  isConnected: boolean;
  connectWallet: () => Promise<void>;
}

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function ConnectWallet({
  account,
  isConnected,
  connectWallet,
}: ConnectWalletProps) {
  const handleCopy = () => {
    if (account) {
      navigator.clipboard.writeText(account);
    }
  };

  if (isConnected && account) {
    return (
      <button
        onClick={handleCopy}
        className="wallet-address"
        title="Click to copy address"
      >
        {truncateAddress(account)}
      </button>
    );
  }

  return (
    <button onClick={connectWallet} className="connect-btn">
      <span className="scan-line" />
      CONNECT WALLET
    </button>
  );
}
