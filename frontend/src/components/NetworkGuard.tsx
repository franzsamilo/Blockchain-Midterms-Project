const SEPOLIA_CHAIN_ID = 11155111;
const SEPOLIA_HEX = "0xaa36a7";

interface NetworkGuardProps {
  chainId: number | null;
  isConnected: boolean;
  children: React.ReactNode;
}

export default function NetworkGuard({
  chainId,
  isConnected,
  children,
}: NetworkGuardProps) {
  const switchNetwork = async () => {
    try {
      await window.ethereum?.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_HEX }],
      });
    } catch (error) {
      console.error("Failed to switch network:", error);
    }
  };

  if (isConnected && chainId !== SEPOLIA_CHAIN_ID) {
    return (
      <div className="network-overlay">
        <div className="network-modal">
          <h2>WRONG NETWORK</h2>
          <p>
            You are not connected to Sepolia testnet. Please switch networks to
            use TipPost.
          </p>
          <button onClick={switchNetwork} className="switch-btn">
            SWITCH TO SEPOLIA
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
