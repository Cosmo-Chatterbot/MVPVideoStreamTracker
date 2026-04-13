import { useState } from "react";
import UploadSection from "./UploadSection";
import VideoPreviewSection from "./VideoPreviewSection";
import ResultSection from "./ResultSection";
import HelpSection from "./HelpSection";
import ThemeCustomizer from "./ThemeCustomizer";
import { useToast } from "@/hooks/use-toast";

export interface VideoClipSettings {
  startTime: number;
  endTime: number;
  mirrored: boolean;
  reversed: boolean;
  playReversed: boolean;
  muted: boolean;
  noAudio: boolean;
}

export default function VideoStitcher() {
  const { toast } = useToast();
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [clipSettings, setClipSettings] = useState<VideoClipSettings[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showThemeCustomizer, setShowThemeCustomizer] = useState(false);
  const [outputFile, setOutputFile] = useState<{
    name: string;
    size: string;
    url: string;
  } | null>(null);

  const handleFileUpload = (files: File[]) => {
    setUploadedFiles((prev) => [...prev, ...files]);
  };

  const handleRemoveVideo = (index: number) => {
    if (index === -1) {
      if (uploadedFiles.length >= 2) {
        const newFiles = [...uploadedFiles];
        [newFiles[0], newFiles[1]] = [newFiles[1], newFiles[0]];
        setUploadedFiles(newFiles);

        const newSettings = [...clipSettings];
        if (newSettings.length >= 2) {
          [newSettings[0], newSettings[1]] = [newSettings[1], newSettings[0]];
          setClipSettings(newSettings);
        }
      }
    } else {
      const newFiles = [...uploadedFiles];
      newFiles.splice(index, 1);
      setUploadedFiles(newFiles);

      const newSettings = [...clipSettings];
      newSettings.splice(index, 1);
      setClipSettings(newSettings);
    }
  };

  const handleClearFiles = () => {
    setUploadedFiles([]);
    setClipSettings([]);
  };

  const handleReset = () => {
    setUploadedFiles([]);
    setClipSettings([]);
    setIsProcessing(false);
    setProgress(0);
    setOutputFile(null);
  };

  const handleClipSettingsChange = (index: number, settings: VideoClipSettings) => {
    setClipSettings((prev) => {
      const next = [...prev];
      next[index] = settings;
      return next;
    });
  };

  const startStitchingProcess = async () => {
    if (uploadedFiles.length < 2) return;

    setIsProcessing(true);
    setProgress(0);

    const formData = new FormData();
    uploadedFiles.forEach((file) => formData.append("videos", file));
    if (clipSettings.length > 0) {
      formData.append("clipSettings", JSON.stringify(clipSettings));
    }

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) { clearInterval(progressInterval); return 90; }
        return prev + 5;
      });
    }, 300);

    try {
      const response = await fetch("/api/stitch", { method: "POST", body: formData });

      clearInterval(progressInterval);

      if (!response.ok) {
        const err = await response.json().catch(() => ({ message: "Unknown error" }));
        throw new Error(err.message || "Error stitching videos");
      }

      setProgress(100);

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      let filename = "stitched_video.mp4";
      const cd = response.headers.get("Content-Disposition");
      if (cd) {
        const match = cd.match(/filename="?([^"]+)"?/);
        if (match?.[1]) filename = match[1];
      }

      setOutputFile({
        name: filename,
        size: `${(blob.size / (1024 * 1024)).toFixed(1)} MB`,
        url,
      });

      setUploadedFiles([]);
      setClipSettings([]);
      setIsProcessing(false);
    } catch (error) {
      clearInterval(progressInterval);
      setIsProcessing(false);
      setProgress(0);
      toast({
        title: "Stitching failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (!outputFile) return;
    const link = document.createElement("a");
    link.href = outputFile.url;
    link.download = outputFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="bg-card rounded-radius shadow-md p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2">
          <h1 className="text-2xl font-bold text-foreground mb-2 sm:mb-0">Video Stitcher</h1>
          <button
            onClick={() => setShowThemeCustomizer((v) => !v)}
            className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2"
          >
            <i className="fas fa-palette"></i>
            Theme
          </button>
        </div>
        <p className="text-muted-foreground">Join videos into a single file with trim, flip, and reverse controls.</p>
      </div>

      {showThemeCustomizer && (
        <ThemeCustomizer onClose={() => setShowThemeCustomizer(false)} />
      )}

      <UploadSection
        uploadedFiles={uploadedFiles}
        onFileUpload={handleFileUpload}
        onClearFiles={handleClearFiles}
        onStitchVideos={startStitchingProcess}
        isProcessing={isProcessing}
      />

      <VideoPreviewSection
        uploadedFiles={uploadedFiles}
        onRemoveVideo={handleRemoveVideo}
        isProcessing={isProcessing}
        progress={progress}
        onClipSettingsChange={handleClipSettingsChange}
      />

      {outputFile && (
        <ResultSection
          outputFile={outputFile}
          onDownload={handleDownload}
          onCreateNew={handleReset}
        />
      )}

      <HelpSection />
    </div>
  );
}
