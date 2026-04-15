export interface Post {
  id: number;
  creator: string;
  imageUrl: string;
  caption: string;
  likes: number;
  totalEarned: string;
  timestamp: number;
}

export interface TransactionState {
  status: "idle" | "pending" | "success" | "error";
  message: string;
  hash?: string;
}
