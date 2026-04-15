import { useState, useEffect, useRef, useCallback } from "react";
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

const LOGO_LETTERS = "TIPPOST".split("");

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

  const [badgePulse, setBadgePulse] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const prevPostCount = useRef(posts.length);

  const hasMetaMask = typeof window.ethereum !== "undefined";

  // Badge pulse on new post
  useEffect(() => {
    if (posts.length > prevPostCount.current) {
      setBadgePulse(true);
      const timer = setTimeout(() => setBadgePulse(false), 500);
      prevPostCount.current = posts.length;
      return () => clearTimeout(timer);
    }
    prevPostCount.current = posts.length;
  }, [posts.length]);

  // Dynamic page title
  useEffect(() => {
    if (txState.status === "pending") {
      document.title = "Processing... — TIPPOST";
    } else if (txState.status === "success") {
      document.title = "Success! — TIPPOST";
    } else if (posts.length > 0) {
      document.title = `(${posts.length}) TIPPOST — Pay-to-Like Social dApp`;
    } else {
      document.title = "TIPPOST — Pay-to-Like Social dApp";
    }
  }, [txState.status, posts.length]);

  // Scroll-to-top visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <NetworkGuard chainId={chainId} isConnected={isConnected}>
      {/* Animated background */}
      <div className="bg-grid">
        <div className="bg-orb" />
        <div className="bg-orb" />
        <div className="bg-orb" />
      </div>

      <div className="app">
        <header className="header">
          <div className="header-left">
            <h1 className="logo" title="TIPPOST — Pay-to-Like Social dApp">
              {LOGO_LETTERS.map((letter, i) => (
                <span
                  key={i}
                  className="logo-letter"
                  style={{ animationDelay: `${i * 0.07}s` }}
                >
                  {letter}
                </span>
              ))}
            </h1>
            {posts.length > 0 && (
              <span
                className={`post-count-badge ${badgePulse ? "pulse" : ""}`}
              >
                {posts.length} {posts.length === 1 ? "POST" : "POSTS"}
              </span>
            )}
          </div>
          <div className="header-right">
            <EarningsDisplay readContract={readContract} account={account} />
            <ConnectWallet
              account={account}
              isConnected={isConnected}
              connectWallet={connectWallet}
              hasMetaMask={hasMetaMask}
            />
          </div>
        </header>

        {!hasMetaMask && (
          <div className="metamask-banner">
            METAMASK REQUIRED &mdash;{" "}
            <a
              href="https://metamask.io/download/"
              target="_blank"
              rel="noopener noreferrer"
            >
              INSTALL HERE
            </a>
          </div>
        )}

        <main className={`main ${!hasMetaMask ? "has-banner" : ""}`}>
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

        {/* Footer */}
        <footer className="app-footer">
          <div className="footer-content">
            <div className="footer-brand">
              <span className="footer-logo">TIPPOST</span>
              <span className="footer-sep">//</span>
              <span className="footer-tagline">Pay-to-Like Social dApp on Sepolia</span>
            </div>
            <div className="footer-links">
              <span className="footer-tech">SOLIDITY + REACT + ETHERS.JS</span>
            </div>
          </div>
          <div className="footer-bar" />
        </footer>

        {/* Scroll-to-top */}
        <button
          className={`scroll-top-btn ${showScrollTop ? "visible" : ""}`}
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Back to top"
        >
          <span className="scroll-top-arrow">&uarr;</span>
        </button>

        <TransactionStatus txState={txState} onClose={resetTransaction} />
      </div>
    </NetworkGuard>
  );
}
