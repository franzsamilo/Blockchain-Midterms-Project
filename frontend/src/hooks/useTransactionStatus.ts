import { useState, useCallback } from "react";
import { TransactionState } from "@/types";

export function useTransactionStatus() {
  const [txState, setTxState] = useState<TransactionState>({
    status: "idle",
    message: "",
  });

  const startTransaction = useCallback((message: string) => {
    setTxState({ status: "pending", message });
  }, []);

  const successTransaction = useCallback((hash: string) => {
    setTxState({
      status: "success",
      message: "Transaction confirmed!",
      hash,
    });

    setTimeout(() => {
      setTxState({ status: "idle", message: "" });
    }, 5000);
  }, []);

  const errorTransaction = useCallback((error: unknown) => {
    let message = "Transaction failed";

    if (error instanceof Error) {
      if (error.message.includes("user rejected")) {
        message = "Transaction cancelled";
      } else if (error.message.includes("Already liked")) {
        message = "You already liked this post";
      } else if (error.message.includes("Cannot like your own")) {
        message = "You cannot like your own post";
      } else if (error.message.includes("insufficient funds")) {
        message = "Insufficient funds";
      } else {
        message = error.message.slice(0, 100);
      }
    }

    setTxState({ status: "error", message });

    setTimeout(() => {
      setTxState({ status: "idle", message: "" });
    }, 5000);
  }, []);

  const resetTransaction = useCallback(() => {
    setTxState({ status: "idle", message: "" });
  }, []);

  return { txState, startTransaction, successTransaction, errorTransaction, resetTransaction };
}
