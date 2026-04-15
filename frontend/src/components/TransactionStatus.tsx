import { TransactionState } from "@/types";

interface TransactionStatusProps {
  txState: TransactionState;
  onClose: () => void;
}

export default function TransactionStatus({
  txState,
  onClose,
}: TransactionStatusProps) {
  if (txState.status === "idle") return null;

  return (
    <div className={`tx-toast ${txState.status}`}>
      {txState.status === "pending" && <div className="tx-progress" />}
      <div className="tx-toast-content">
        <div className="tx-icon">
          {txState.status === "pending" && <span className="spinner" />}
          {txState.status === "success" && <span>&#10003;</span>}
          {txState.status === "error" && <span>&#10007;</span>}
        </div>
        <div className="tx-info">
          <p className="tx-message">{txState.message}</p>
          {txState.hash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${txState.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="tx-link"
            >
              VIEW ON ETHERSCAN &rarr;
            </a>
          )}
        </div>
        <button onClick={onClose} className="tx-close">
          &times;
        </button>
      </div>
    </div>
  );
}
