import { useState, useEffect } from "react";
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

function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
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

  const isOwnPost =
    account && post.creator.toLowerCase() === account.toLowerCase();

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

  const handleLike = async () => {
    if (!writeContract || liked || isOwnPost || liking) return;

    try {
      setLiking(true);
      onTxStart("Sending tip...");
      const tx: ContractTransactionResponse = await writeContract.likePost(
        post.id,
        {
          value: ethers.parseEther("0.0001"),
        }
      );
      await tx.wait();
      setLiked(true);
      setAnimateLike(true);
      setTimeout(() => setAnimateLike(false), 600);
      onTxSuccess(tx.hash);
    } catch (error) {
      onTxError(error);
    } finally {
      setLiking(false);
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(post.creator);
  };

  return (
    <div
      className="post-card"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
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
          />
        )}
      </div>

      <div className="post-content">
        <p className="post-caption">{post.caption}</p>

        <div className="post-footer">
          <button
            className="creator-address"
            onClick={copyAddress}
            title="Click to copy"
          >
            {truncateAddress(post.creator)}
          </button>

          <div className="post-actions">
            <button
              onClick={handleLike}
              disabled={!!isOwnPost || liked || liking}
              className={`like-btn ${liked ? "liked" : ""} ${
                isOwnPost ? "own-post" : ""
              } ${animateLike ? "burst" : ""}`}
            >
              <span className="heart-icon">
                {liked ? "❤️" : "♡"}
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
