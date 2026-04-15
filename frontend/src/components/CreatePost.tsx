import { useState } from "react";
import { Contract, ContractTransactionResponse } from "ethers";

interface CreatePostProps {
  writeContract: Contract | null;
  isConnected: boolean;
  onTxStart: (msg: string) => void;
  onTxSuccess: (hash: string) => void;
  onTxError: (err: unknown) => void;
}

export default function CreatePost({
  writeContract,
  isConnected,
  onTxStart,
  onTxSuccess,
  onTxError,
}: CreatePostProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!writeContract || !imageUrl.trim() || !caption.trim()) return;

    try {
      setSubmitting(true);
      onTxStart("Creating post...");
      const tx: ContractTransactionResponse = await writeContract.createPost(
        imageUrl.trim(),
        caption.trim()
      );
      await tx.wait();
      onTxSuccess(tx.hash);
      setImageUrl("");
      setCaption("");
      setImageError(false);
      setIsOpen(false);
    } catch (error) {
      onTxError(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isConnected) return null;

  return (
    <div className="create-post">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="toggle-create-btn"
      >
        {isOpen ? "[ CLOSE ]" : "[ + NEW POST ]"}
      </button>

      {isOpen && (
        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-group">
            <label>IMAGE URL</label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setImageError(false);
              }}
              placeholder="https://picsum.photos/600/400"
              disabled={submitting}
            />
          </div>

          {imageUrl && (
            <div className="image-preview">
              {imageError ? (
                <div className="image-fallback">
                  <div className="static-noise" />
                  <span>IMAGE FAILED TO LOAD</span>
                </div>
              ) : (
                <img
                  src={imageUrl}
                  alt="Preview"
                  onError={() => setImageError(true)}
                />
              )}
            </div>
          )}

          <div className="form-group">
            <label>
              CAPTION
              <span className={`char-count ${caption.length > 280 ? "over-limit" : ""}`}>
                {caption.length}/280
              </span>
            </label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write something..."
              rows={3}
              maxLength={280}
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={submitting || !imageUrl.trim() || !caption.trim()}
          >
            {submitting ? "POSTING..." : "POST"}
          </button>
        </form>
      )}
    </div>
  );
}
