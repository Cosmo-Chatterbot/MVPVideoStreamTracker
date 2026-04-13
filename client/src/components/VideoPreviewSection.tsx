import { useState, useEffect, useRef, useCallback } from "react";
import { VideoClipSettings } from "./VideoStitcher";

interface VideoClip {
  startTime: number;
  endTime: number;
  duration: number;
  mirrored: boolean;
  reversed: boolean;
  playReversed: boolean;
  muted: boolean;
  noAudio: boolean;
}

interface VideoPreviewSectionProps {
  uploadedFiles: File[];
  onRemoveVideo: (index: number) => void;
  isProcessing: boolean;
  progress: number;
  onClipSettingsChange?: (index: number, settings: VideoClipSettings) => void;
}

export default function VideoPreviewSection({
  uploadedFiles,
  onRemoveVideo,
  isProcessing,
  progress,
  onClipSettingsChange,
}: VideoPreviewSectionProps) {
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [videoClips, setVideoClips] = useState<VideoClip[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    const urls = uploadedFiles.map((file) => URL.createObjectURL(file));
    setVideoUrls(urls);
    setVideoClips(
      uploadedFiles.map(() => ({
        startTime: 0,
        endTime: 0,
        duration: 0,
        mirrored: false,
        reversed: false,
        playReversed: false,
        muted: false,
        noAudio: false,
      }))
    );
    videoRefs.current = videoRefs.current.slice(0, uploadedFiles.length);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [uploadedFiles]);

  const notifyClipSettings = useCallback(
    (index: number, clip: VideoClip) => {
      onClipSettingsChange?.(index, {
        startTime: clip.startTime,
        endTime: clip.endTime,
        mirrored: clip.mirrored,
        reversed: clip.reversed,
        playReversed: clip.playReversed,
        muted: clip.muted,
        noAudio: clip.noAudio,
      });
    },
    [onClipSettingsChange]
  );

  useEffect(() => {
    videoClips.forEach((clip, index) => {
      if (clip.duration > 0) notifyClipSettings(index, clip);
    });
  }, [videoClips, notifyClipSettings]);

  const handleMetadataLoaded = (index: number) => {
    const video = videoRefs.current[index];
    if (video) {
      const duration = video.duration;
      setVideoClips((clips) => {
        const next = [...clips];
        next[index] = { ...next[index], endTime: duration, duration };
        return next;
      });
    }
  };

  const updateClip = (index: number, patch: Partial<VideoClip>) => {
    setVideoClips((clips) => {
      const next = [...clips];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  };

  const handleStartTimeChange = (index: number, value: number) => {
    updateClip(index, {
      startTime: value,
      endTime: Math.max(videoClips[index]?.endTime ?? value + 0.1, value + 0.1),
    });
    const video = videoRefs.current[index];
    if (video) video.currentTime = value;
  };

  const handleEndTimeChange = (index: number, value: number) => {
    updateClip(index, {
      endTime: Math.max(value, (videoClips[index]?.startTime ?? 0) + 0.1),
    });
    const video = videoRefs.current[index];
    if (video) video.currentTime = value;
  };

  const resetTrim = (index: number) => {
    const video = videoRefs.current[index];
    updateClip(index, { startTime: 0, endTime: video?.duration ?? videoClips[index]?.duration ?? 0 });
  };

  const resetOrientation = (index: number) => updateClip(index, { mirrored: false, reversed: false });
  const resetDirection = (index: number) => updateClip(index, { playReversed: false });

  const activeButton = "bg-primary/20 text-primary border border-primary/30";
  const inactiveButton = "bg-secondary/20 hover:bg-secondary/40 text-foreground";

  return (
    <div className="bg-card rounded-radius shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Your Videos</h2>

      {!isProcessing && uploadedFiles.length === 0 && (
        <div className="text-center py-8">
          <i className="fas fa-film text-3xl text-muted-foreground mb-3"></i>
          <p className="text-muted-foreground">No videos uploaded yet</p>
        </div>
      )}

      {!isProcessing && uploadedFiles.length > 0 && (
        <div className="space-y-6">
          {uploadedFiles.length >= 2 && (
            <div className="flex justify-center mb-2">
              <button
                className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-4 py-2 rounded-radius flex items-center gap-2 text-sm"
                onClick={() => onRemoveVideo(-1)}
                title="Switch video positions"
              >
                <i className="fas fa-exchange-alt"></i>
                Switch Video Order
              </button>
            </div>
          )}

          {uploadedFiles.map((file, index) => {
            const clip = videoClips[index];
            const url = videoUrls[index];
            return (
              <div key={index} className="border border-border rounded-radius p-4">
                {/* File header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    <div className="bg-secondary w-10 h-10 rounded-radius flex items-center justify-center mr-3 shrink-0">
                      <span className="text-xs font-bold text-secondary-foreground">{index + 1}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate max-w-[200px]" title={file.name}>{file.name}</p>
                      <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <button
                    className="p-2 bg-destructive/10 hover:bg-destructive/20 rounded-full text-destructive ml-2 shrink-0"
                    onClick={() => onRemoveVideo(index)}
                    title="Remove video"
                  >
                    <i className="fas fa-trash-alt text-sm"></i>
                  </button>
                </div>

                {/* Video preview */}
                <div className="relative mb-4 rounded-radius overflow-hidden bg-black/5">
                  {url && (
                    <video
                      ref={(el) => { videoRefs.current[index] = el; }}
                      src={url}
                      className={`w-full h-auto max-h-[200px] object-contain ${clip?.mirrored ? "scale-x-[-1]" : ""} ${clip?.reversed ? "scale-y-[-1]" : ""}`}
                      controls
                      preload="metadata"
                      onLoadedMetadata={() => handleMetadataLoaded(index)}
                      muted={clip?.muted}
                    />
                  )}
                </div>

                {clip?.duration > 0 && (
                  <div className="space-y-3">
                    {/* Trim */}
                    <div className="p-3 bg-muted/30 rounded-radius border border-border">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-medium flex items-center gap-1">
                          <i className="fas fa-cut"></i> Trim
                        </h3>
                        <button
                          onClick={() => resetTrim(index)}
                          className="text-xs text-primary hover:text-primary/80"
                        >
                          Reset
                        </button>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-2">
                        <span>Start: {formatTime(clip.startTime)}</span>
                        <span>End: {formatTime(clip.endTime)}</span>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">Start Point</label>
                          <input
                            type="range"
                            min={0}
                            max={clip.duration}
                            step={0.01}
                            value={clip.startTime}
                            onChange={(e) => handleStartTimeChange(index, parseFloat(e.target.value))}
                            className="w-full accent-primary"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground block mb-1">End Point</label>
                          <input
                            type="range"
                            min={0}
                            max={clip.duration}
                            step={0.01}
                            value={clip.endTime}
                            onChange={(e) => handleEndTimeChange(index, parseFloat(e.target.value))}
                            className="w-full accent-primary"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Orientation */}
                    <div className="p-3 bg-muted/30 rounded-radius border border-border">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-medium flex items-center gap-1">
                          <i className="fas fa-arrows-alt"></i> Orientation
                        </h3>
                        <button onClick={() => resetOrientation(index)} className="text-xs text-primary hover:text-primary/80">Reset</button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          className={`px-3 py-1 text-sm rounded flex items-center gap-1 ${clip.mirrored ? activeButton : inactiveButton}`}
                          onClick={() => updateClip(index, { mirrored: !clip.mirrored })}
                        >
                          <i className="fas fa-arrows-alt-h"></i> Mirror
                        </button>
                        <button
                          className={`px-3 py-1 text-sm rounded flex items-center gap-1 ${clip.reversed ? activeButton : inactiveButton}`}
                          onClick={() => updateClip(index, { reversed: !clip.reversed })}
                        >
                          <i className="fas fa-arrows-alt-v"></i> Flip
                        </button>
                      </div>
                    </div>

                    {/* Playback */}
                    <div className="p-3 bg-muted/30 rounded-radius border border-border">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-medium flex items-center gap-1">
                          <i className="fas fa-backward"></i> Playback
                        </h3>
                        <button onClick={() => resetDirection(index)} className="text-xs text-primary hover:text-primary/80">Reset</button>
                      </div>
                      <button
                        className={`px-3 py-1 text-sm rounded flex items-center gap-1 ${clip.playReversed ? activeButton : inactiveButton}`}
                        onClick={() => updateClip(index, { playReversed: !clip.playReversed })}
                      >
                        <i className={`fas ${clip.playReversed ? "fa-play" : "fa-backward"}`}></i>
                        {clip.playReversed ? "Normal Speed" : "Reverse"}
                      </button>
                    </div>

                    {/* Audio */}
                    <div className="p-3 bg-muted/30 rounded-radius border border-border">
                      <h3 className="text-sm font-medium flex items-center gap-1 mb-2">
                        <i className="fas fa-volume-up"></i> Audio
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <button
                          className={`px-3 py-1 text-sm rounded flex items-center gap-1 ${clip.muted ? activeButton : inactiveButton}`}
                          onClick={() => updateClip(index, { muted: !clip.muted })}
                          title="Mute preview only"
                        >
                          <i className="fas fa-volume-mute"></i>
                          {clip.muted ? "Unmute Preview" : "Mute Preview"}
                        </button>
                        <button
                          className={`px-3 py-1 text-sm rounded flex items-center gap-1 ${clip.noAudio ? activeButton : inactiveButton}`}
                          onClick={() => updateClip(index, { noAudio: !clip.noAudio })}
                          title="Remove audio from final output"
                        >
                          <i className={`fas ${clip.noAudio ? "fa-undo" : "fa-times"}`}></i>
                          {clip.noAudio ? "Restore Audio" : "Remove Audio"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {isProcessing && (
        <div className="py-6 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <p className="font-medium">Stitching in progress…</p>
            <span className="text-sm text-muted-foreground">{progress}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-center text-muted-foreground">
            This may take a few moments depending on the file sizes
          </p>
        </div>
      )}
    </div>
  );
}
