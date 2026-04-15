import { useState, useEffect, useCallback } from "react";
import { Contract, ethers } from "ethers";
import { Post } from "@/types";

export function usePosts(readContract: Contract | null) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    if (!readContract) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const rawPosts = await readContract.getAllPosts();

      const formatted: Post[] = rawPosts.map(
        (p: [bigint, string, string, string, bigint, bigint, bigint]) => ({
          id: Number(p[0]),
          creator: p[1],
          imageUrl: p[2],
          caption: p[3],
          likes: Number(p[4]),
          totalEarned: ethers.formatEther(p[5]),
          timestamp: Number(p[6]),
        })
      );

      setPosts(formatted.reverse());
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setLoading(false);
    }
  }, [readContract]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    if (!readContract) return;

    const handlePostCreated = () => {
      fetchPosts();
    };

    const handlePostLiked = () => {
      fetchPosts();
    };

    readContract.on("PostCreated", handlePostCreated);
    readContract.on("PostLiked", handlePostLiked);

    return () => {
      readContract.removeAllListeners("PostCreated");
      readContract.removeAllListeners("PostLiked");
    };
  }, [readContract, fetchPosts]);

  return { posts, loading, refetch: fetchPosts };
}
