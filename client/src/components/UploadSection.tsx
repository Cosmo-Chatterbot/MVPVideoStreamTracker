import { useRef } from "react";

interface UploadSectionProps {
  uploadedFiles: File[];
  onFileUpload: (files: File[]) => void;
  onClearFiles: () => void;
  onStitchVideos: () => void;
  isProcessing: boolean;
}

export default function UploadSection({
  uploadedFiles,
  onFileUpload,
  onClearFiles,
  onStitchVideos,
  isProcessing,
}: UploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDropzoneClick = () => {
    if (!isProcessing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter((f) => f.type.startsWith("video/"));
      onFileUpload(files);
      e.target.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isProcessing) e.currentTarget.classList.add("bg-secondary/30");
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove("bg-secondary/30");
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove("bg-secondary/30");
    if (!isProcessing && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("video/"));
      onFileUpload(files);
    }
  };

  const canStitch = uploadedFiles.length >= 2 && !isProcessing;

  return (
    <div className="bg-card rounded-radius shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Upload Videos</h2>
      <p className="text-muted-foreground mb-4">
        Select two or more video files to join them together. Max file size: 500MB each.
      </p>

      <div
        className={`dropzone rounded-radius p-8 mb-4 text-center transition-all hover:bg-secondary/30 ${
          isProcessing ? "opacity-50 pointer-events-none" : "cursor-pointer"
        }`}
        onClick={handleDropzoneClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center">
          <i className="fas fa-cloud-upload-alt text-4xl text-primary mb-4"></i>
          <p className="mb-2 font-medium">Drag videos here or click to select files</p>
          <p className="text-sm text-muted-foreground">Supported formats: MP4, MOV, AVI, WebM</p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="video/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          <span>{uploadedFiles.length}</span> video{uploadedFiles.length !== 1 ? "s" : ""} selected
          {uploadedFiles.length === 1 && (
            <span className="ml-2 text-orange-500">— add at least one more</span>
          )}
        </div>
        <button
          className="text-sm text-primary hover:text-primary/80 font-medium disabled:opacity-40"
          onClick={onClearFiles}
          disabled={isProcessing || uploadedFiles.length === 0}
        >
          Clear all
        </button>
      </div>

      <button
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 px-4 rounded-radius font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={!canStitch}
        onClick={onStitchVideos}
      >
        {isProcessing ? "Processing…" : `Stitch ${uploadedFiles.length > 0 ? uploadedFiles.length : ""} Videos`}
      </button>
    </div>
  );
}
