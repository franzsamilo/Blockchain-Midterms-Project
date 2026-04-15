import { useWallet } from "@/hooks/useWallet";
import { useContract } from "@/hooks/useContract";
import { usePosts } from "@/hooks/usePosts";
import { useTransactionStatus } from "@/hooks/useTransactionStatus";
import ConnectWallet from "@/components/ConnectWallet";
import NetworkGuard from "@/components/NetworkGuard";
import CreatePost from "@/components/CreatePost";
import PostFeed from "@/components/PostFeed";
import EarningsDisplay from "@/components/EarningsDisplay";
import TransactionStatus from "@/components/TransactionStatus";

export default function App() {
  const { account, provider, signer, isConnected, connectWallet, chainId } =
    useWallet();
  const { readContract, writeContract } = useContract(provider, signer);
  const { posts, loading } = usePosts(readContract);
  const {
    txState,
    startTransaction,
    successTransaction,
    errorTransaction,
    resetTransaction,
  } = useTransactionStatus();

  return (
    <NetworkGuard chainId={chainId} isConnected={isConnected}>
      <div className="app">
        <header className="header">
          <h1 className="logo">TIPPOST</h1>
          <div className="header-right">
            <EarningsDisplay readContract={readContract} account={account} />
            <ConnectWallet
              account={account}
              isConnected={isConnected}
              connectWallet={connectWallet}
            />
          </div>
        </header>

        <main className="main">
          <CreatePost
            writeContract={writeContract}
            isConnected={isConnected}
            onTxStart={startTransaction}
            onTxSuccess={successTransaction}
            onTxError={errorTransaction}
          />
          <PostFeed
            posts={posts}
            loading={loading}
            readContract={readContract}
            writeContract={writeContract}
            account={account}
            onTxStart={startTransaction}
            onTxSuccess={successTransaction}
            onTxError={errorTransaction}
          />
        </main>

        <TransactionStatus txState={txState} onClose={resetTransaction} />
      </div>
    </NetworkGuard>
  );
}
