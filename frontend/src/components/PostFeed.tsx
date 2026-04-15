import { Contract } from "ethers";
import { Post } from "@/types";
import PostCard from "./PostCard";

interface PostFeedProps {
  posts: Post[];
  loading: boolean;
  readContract: Contract | null;
  writeContract: Contract | null;
  account: string | null;
  onTxStart: (msg: string) => void;
  onTxSuccess: (hash: string) => void;
  onTxError: (err: unknown) => void;
}

export default function PostFeed({
  posts,
  loading,
  readContract,
  writeContract,
  account,
  onTxStart,
  onTxSuccess,
  onTxError,
}: PostFeedProps) {
  if (loading) {
    return (
      <div className="feed-loading">
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="empty-feed">
        <div className="glitch-empty-text" data-text="NO POSTS YET">
          NO POSTS YET
        </div>
        <div className="blinking-prompt">
          &gt; waiting for first post<span className="cursor">_</span>
        </div>
      </div>
    );
  }

  return (
    <div className="post-feed">
      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          readContract={readContract}
          writeContract={writeContract}
          account={account}
          index={index}
          onTxStart={onTxStart}
          onTxSuccess={onTxSuccess}
          onTxError={onTxError}
        />
      ))}
    </div>
  );
}
