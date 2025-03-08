import React, { useState, useEffect, useRef } from 'react';

import { VideoClipSettings } from './VideoStitcher';

interface VideoClip {
  startTime: number;
  endTime: number;
  duration: number;
  mirrored: boolean;
  reversed: boolean;
  playReversed: boolean; // Added playReversed property
  muted: boolean; // Added muted property
  noAudio: boolean; // Added noAudio property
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
  onClipSettingsChange
}: VideoPreviewSectionProps) {
  // Create object URLs for the video files
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [videoClips, setVideoClips] = useState<VideoClip[]>([]);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  // Format file size to human-readable format
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  // Format time in seconds to MM:SS format
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Create object URLs for the video files
  useEffect(() => {
    // Create new URL objects for current files
    const urls = uploadedFiles.map(file => URL.createObjectURL(file));
    setVideoUrls(urls);

    // Initialize video clips with default values
    const newClips = uploadedFiles.map(() => ({
      startTime: 0,
      endTime: 0, // Will be updated when video metadata loads
      duration: 0, // Will be updated when video metadata loads
      mirrored: false,
      reversed: false,
      playReversed: false, // Added playReversed property initialization
      muted: false, // Added muted property initialization
      noAudio: false // Added noAudio property initialization
    }));
    setVideoClips(newClips);

    // Initialize videoRefs array
    videoRefs.current = videoRefs.current.slice(0, uploadedFiles.length);

    // Clean up function to revoke object URLs when component unmounts or files change
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [uploadedFiles]);

  // Handle video metadata loaded to get duration
  const handleMetadataLoaded = (index: number) => {
    const video = videoRefs.current[index];
    if (video) {
      const duration = video.duration;
      setVideoClips(clips => {
        const newClips = [...clips];
        const newClip = {
          ...newClips[index],
          endTime: duration,
          duration: duration
        };

        newClips[index] = newClip;
        return newClips;
      });
    }
  };

  // Use useEffect to notify parent whenever clipSettings change
  useEffect(() => {
    videoClips.forEach((clip, index) => {
      if (clip.duration > 0) { // Only notify when we have valid clips with duration
        notifyClipSettingsChange(index, clip);
      }
    });
  }, [videoClips, onClipSettingsChange]);

  // Notify parent component of clip settings changes
  const notifyClipSettingsChange = (index: number, clip: VideoClip) => {
    if (onClipSettingsChange) {
      onClipSettingsChange(index, {
        startTime: clip.startTime,
        endTime: clip.endTime,
        mirrored: clip.mirrored,
        reversed: clip.reversed,
        playReversed: clip.playReversed, // Added playReversed property
        muted: clip.muted, // Added muted property
        noAudio: clip.noAudio // Added noAudio property
      });
    }
  };

  // Handle clip start time change
  const handleStartTimeChange = (index: number, value: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      const newClip = {
        ...newClips[index],
        startTime: value,
        // Ensure start time doesn't exceed end time
        endTime: Math.max(newClips[index].endTime, value + 0.1)
      };

      newClips[index] = newClip;
      return newClips;
    });

    // Update video's current time to reflect the start time
    const video = videoRefs.current[index];
    if (video) {
      video.currentTime = value;
    }
  };

  // Handle clip end time change
  const handleEndTimeChange = (index: number, value: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      const newClip = {
        ...newClips[index],
        // Ensure end time isn't less than start time
        endTime: Math.max(value, newClips[index].startTime + 0.1)
      };

      newClips[index] = newClip;
      return newClips;
    });

    // Update video's current time to reflect the end time
    const video = videoRefs.current[index];
    if (video) {
      video.currentTime = value;
    }
  };

  // Toggle mirroring effect for a clip (horizontal flip)
  const toggleMirror = (index: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      newClips[index] = {
        ...newClips[index],
        mirrored: !newClips[index].mirrored
      };
      return newClips;
    });
  };

  // Toggle vertical flip effect for a clip
  const toggleReverse = (index: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      newClips[index] = {
        ...newClips[index],
        reversed: !newClips[index].reversed
      };
      return newClips;
    });
  };

  // Toggle play in reverse time effect for a clip
  const togglePlayReversed = (index: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      newClips[index] = {
        ...newClips[index],
        playReversed: !newClips[index].playReversed
      };
      return newClips;
    });
  };

  const toggleMute = (index: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      newClips[index] = { ...newClips[index], muted: !newClips[index].muted };
      return newClips;
    });
  };

  const toggleRemoveAudio = (index: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      newClips[index] = { ...newClips[index], noAudio: !newClips[index].noAudio };
      return newClips;
    });
  };

  const resetTrim = (index: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      const video = videoRefs.current[index];
      if (video) {
        newClips[index] = { ...newClips[index], startTime: 0, endTime: video.duration };
      }
      return newClips;
    });
  };

  const resetOrientation = (index: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      newClips[index] = { ...newClips[index], mirrored: false, reversed: false };
      return newClips;
    });
  };

  const resetDirection = (index: number) => {
    setVideoClips(clips => {
      const newClips = [...clips];
      newClips[index] = { ...newClips[index], playReversed: false };
      return newClips;
    });
  };

  return (
    <div className="bg-card rounded-radius shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Your Videos</h2>

      {/* Empty state */}
      {!isProcessing && uploadedFiles.length === 0 && (
        <div className="text-center py-8">
          <i className="fas fa-film text-3xl text-muted mb-3"></i>
          <p className="text-muted-foreground">No videos uploaded yet</p>
        </div>
      )}

      {/* Video list with previews */}
      {!isProcessing && uploadedFiles.length > 0 && (
        <div className="space-y-6">
          {/* Switch places button (only show when exactly 2 videos) */}
          {uploadedFiles.length === 2 && (
            <div className="flex justify-center mb-2">
              <button 
                className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-4 py-2 rounded-radius flex items-center gap-2"
                onClick={() => onRemoveVideo(-1)} // Using -1 as a special value to indicate switch
                title="Switch video positions"
              >
                <i className="fas fa-exchange-alt"></i>
                Switch Video Positions
              </button>
            </div>
          )}

          {uploadedFiles.map((file, index) => (
            <div key={index} className="video-item border border-border rounded-radius p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center">
                  <div className="bg-secondary w-10 h-10 rounded-radius flex items-center justify-center mr-3">
                    <i className="fas fa-video text-secondary-foreground"></i>
                  </div>
                  <div>
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button 
                    className="p-2 bg-secondary/20 hover:bg-secondary/40 rounded-full text-muted-foreground"
                    onClick={() => toggleMirror(index)}
                    title="Mirror video horizontally"
                  >
                    <i className="fas fa-flip-horizontal"></i>
                  </button>
                  <button 
                    className="p-2 bg-secondary/20 hover:bg-secondary/40 rounded-full text-muted-foreground"
                    onClick={() => toggleReverse(index)}
                    title="Flip video vertically"
                  >
                    <i className="fas fa-flip-vertical"></i>
                  </button>
                  <button 
                    className="p-2 bg-destructive/20 hover:bg-destructive/40 rounded-full text-destructive"
                    onClick={() => onRemoveVideo(index)}
                    title="Remove video"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                  <button
                    className="p-2 bg-secondary/20 hover:bg-secondary/40 rounded-full text-muted-foreground"
                    onClick={() => togglePlayReversed(index)}
                    title="Play in reverse"
                  >
                    <i className="fas fa-backward"></i>
                  </button>
                </div>
              </div>

              {/* Video preview */}
              <div className="relative mb-4 rounded-radius overflow-hidden bg-black/5">
                {videoUrls[index] && (
                  <video 
                    ref={el => videoRefs.current[index] = el}
                    src={videoUrls[index]}
                    className={`w-full h-auto max-h-[200px] object-contain ${videoClips[index]?.mirrored ? 'scale-x-[-1]' : ''} ${videoClips[index]?.reversed ? 'scale-y-[-1]' : ''}`}
                    controls
                    preload="metadata"
                    onLoadedMetadata={() => handleMetadataLoaded(index)}
                    muted={videoClips[index]?.muted}
                  />
                )}
              </div>

              {/* Editing Controls */}
              {videoClips[index]?.duration > 0 && (
                <div className="space-y-4">
                  {/* Trim controls */}
                  <div className="p-3 bg-card/50 rounded-radius border border-border">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-medium flex items-center">
                        <i className="fas fa-cut mr-2"></i> Trim Clip
                      </h3>
                      <button 
                        onClick={() => resetTrim(index)}
                        className="text-xs bg-secondary/20 hover:bg-secondary/40 px-2 py-1 rounded text-primary"
                        title="Reset trim settings"
                      >
                        Reset Trim
                      </button>
                    </div>

                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Start Time: {formatTime(videoClips[index].startTime)}</span>
                      <span>End Time: {formatTime(videoClips[index].endTime)}</span>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">Start Point:</label>
                        <input 
                          type="range" 
                          min="0" 
                          max={videoClips[index].duration} 
                          step="0.01"
                          value={videoClips[index].startTime}
                          onChange={(e) => handleStartTimeChange(index, parseFloat(e.target.value))}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground block mb-1">End Point:</label>
                        <input 
                          type="range" 
                          min="0" 
                          max={videoClips[index].duration} 
                          step="0.01"
                          value={videoClips[index].endTime}
                          onChange={(e) => handleEndTimeChange(index, parseFloat(e.target.value))}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Audio controls */}
                  <div className="p-3 bg-card/50 rounded-radius border border-border">
                    <h3 className="text-sm font-medium flex items-center mb-2">
                      <i className="fas fa-volume-up mr-2"></i> Audio Controls
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        className={`px-3 py-1 text-sm rounded ${videoClips[index]?.muted ? 'bg-secondary text-secondary-foreground' : 'bg-secondary/20 hover:bg-secondary/40 text-foreground'}`}
                        onClick={() => toggleMute(index)}
                      >
                        {videoClips[index]?.muted ? <><i className="fas fa-volume-mute mr-1"></i> Unmute</> : <><i className="fas fa-volume-mute mr-1"></i> Mute</>}
                      </button>
                      <button 
                        className={`px-3 py-1 text-sm rounded ${videoClips[index]?.noAudio ? 'bg-secondary text-secondary-foreground' : 'bg-secondary/20 hover:bg-secondary/40 text-foreground'}`}
                        onClick={() => toggleRemoveAudio(index)}
                      >
                        {videoClips[index]?.noAudio ? <><i className="fas fa-undo mr-1"></i> Restore Audio</> : <><i className="fas fa-times mr-1"></i> Remove Audio</>}
                      </button>
                    </div>
                  </div>

                  {/* Mirror & Flip controls */}
                  <div className="p-3 bg-card/50 rounded-radius border border-border">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-medium flex items-center">
                        <i className="fas fa-arrows-alt mr-2"></i> Orientation
                      </h3>
                      <button 
                        onClick={() => resetOrientation(index)}
                        className="text-xs bg-secondary/20 hover:bg-secondary/40 px-2 py-1 rounded text-primary"
                      >
                        Reset Orientation
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        className={`px-3 py-1 text-sm rounded flex items-center ${videoClips[index]?.mirrored ? 'bg-secondary text-secondary-foreground' : 'bg-secondary/20 hover:bg-secondary/40 text-foreground'}`}
                        onClick={() => toggleMirror(index)}
                      >
                        <i className="fas fa-arrows-alt-h mr-1"></i> Mirror
                      </button>
                      <button 
                        className={`px-3 py-1 text-sm rounded flex items-center ${videoClips[index]?.reversed ? 'bg-secondary text-secondary-foreground' : 'bg-secondary/20 hover:bg-secondary/40 text-foreground'}`}
                        onClick={() => toggleReverse(index)}
                      >
                        <i className="fas fa-arrows-alt-v mr-1"></i> Flip
                      </button>
                    </div>
                  </div>

                  {/* Playback direction */}
                  <div className="p-3 bg-card/50 rounded-radius border border-border">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="text-sm font-medium flex items-center">
                        <i className="fas fa-backward mr-2"></i> Playback Direction
                      </h3>
                      <button 
                        onClick={() => resetDirection(index)}
                        className="text-xs bg-secondary/20 hover:bg-secondary/40 px-2 py-1 rounded text-primary"
                      >
                        Reset Direction
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        className={`px-3 py-1 text-sm rounded flex items-center ${videoClips[index]?.playReversed ? 'bg-secondary text-secondary-foreground' : 'bg-secondary/20 hover:bg-secondary/40 text-foreground'}`}
                        onClick={() => togglePlayReversed(index)}
                      >
                        {videoClips[index]?.playReversed ? <><i className="fas fa-play mr-1"></i> Normal</> : <><i className="fas fa-backward mr-1"></i> Reverse</>}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Processing state */}
      {isProcessing && (
        <div className="py-6 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <p className="font-medium">Stitching in progress...</p>
            <span className="text-sm text-muted-foreground">{progress}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-sm text-center text-muted-foreground">This may take a few moments depending on the file sizes</p>
        </div>
      )}
    </div>
  );
}