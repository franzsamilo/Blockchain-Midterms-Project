import { useState, useEffect, useRef } from "react";
import { Contract, ethers, ContractTransactionResponse } from "ethers";
import { Post } from "@/types";

interface PostCardProps {
  post: Post;
  readContract: Contract | null;
  writeContract: Contract | null;
  account: string | null;
  index: number;
  onTxStart: (msg: string) => void;
  onTxSuccess: (hash: string) => void;
  onTxError: (err: unknown) => void;
}

const ACCENT_COLORS = ["accent-green", "accent-pink", "accent-blue", "accent-yellow"];

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatTimestamp(ts: number): string {
  const date = new Date(ts * 1000);
  const now = Date.now();
  const diff = now - date.getTime();

  if (diff < 60_000) return "JUST NOW";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}M AGO`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}H AGO`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" }).toUpperCase();
}

export default function PostCard({
  post,
  readContract,
  writeContract,
  account,
  index,
  onTxStart,
  onTxSuccess,
  onTxError,
}: PostCardProps) {
  const [liked, setLiked] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [liking, setLiking] = useState(false);
  const [animateLike, setAnimateLike] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [showCopyTooltip, setShowCopyTooltip] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const isOwnPost =
    account && post.creator.toLowerCase() === account.toLowerCase();

  const accentClass = ACCENT_COLORS[post.id % ACCENT_COLORS.length];

  useEffect(() => {
    const checkLiked = async () => {
      if (!readContract || !account) return;
      try {
        const result = await readContract.checkLiked(post.id, account);
        setLiked(result);
      } catch (error) {
        console.error("Failed to check liked:", error);
      }
    };
    checkLiked();
  }, [readContract, account, post.id]);

  // IntersectionObserver for scroll-proximity glow
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        el.classList.toggle("in-view", entry.isIntersecting);
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleLike = async () => {
    if (!writeContract || liked || isOwnPost || liking) return;

    try {
      setLiking(true);
      onTxStart("Sending tip...");
      const tx: ContractTransactionResponse = await writeContract.likePost(
        post.id,
        { value: ethers.parseEther("0.0001") }
      );
      await tx.wait();
      setLiked(true);
      setAnimateLike(true);
      setShowParticles(true);
      setTimeout(() => {
        setAnimateLike(false);
        setShowParticles(false);
      }, 700);
      onTxSuccess(tx.hash);
    } catch (error) {
      onTxError(error);
    } finally {
      setLiking(false);
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(post.creator);
    setShowCopyTooltip(true);
    setTimeout(() => setShowCopyTooltip(false), 1500);
  };

  return (
    <div
      ref={cardRef}
      className={`post-card ${accentClass}`}
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      {/* Rotating border glow on hover */}
      <div className="rotating-border" />

      {/* Timestamp side label */}
      {post.timestamp > 0 && (
        <span className="post-timestamp">{formatTimestamp(post.timestamp)}</span>
      )}

      <div className="post-image-container">
        {imageError ? (
          <div className="image-fallback">
            <div className="static-noise" />
            <span>IMAGE NOT FOUND</span>
          </div>
        ) : (
          <img
            src={post.imageUrl}
            alt={post.caption}
            className="post-image"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        )}
      </div>

      <div className="post-content">
        <p className="post-caption">{post.caption}</p>

        <div className="post-footer">
          <div className="copy-wrapper">
            <button
              className="creator-address"
              onClick={copyAddress}
              title="Click to copy"
            >
              {truncateAddress(post.creator)}
            </button>
            {showCopyTooltip && (
              <span className="copy-tooltip">COPIED!</span>
            )}
          </div>

          <div className="post-actions">
            <button
              onClick={handleLike}
              disabled={!!isOwnPost || liked || liking}
              className={`like-btn ${liked ? "liked" : ""} ${
                isOwnPost ? "own-post" : ""
              } ${animateLike ? "burst" : ""}`}
            >
              {/* Particle explosion */}
              <div className="particle-container">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    className={`particle ${showParticles ? "explode" : ""}`}
                  />
                ))}
              </div>

              <span className="heart-icon">
                {liked ? "\u2764\uFE0F" : "\u2661"}
              </span>
              <span className="like-text">
                {liked ? "LIKED" : liking ? "..." : "0.0001 ETH"}
              </span>
            </button>

            <div className="post-stats">
              <span className="like-count">{post.likes}</span>
              <span className="eth-earned">{post.totalEarned} ETH</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
