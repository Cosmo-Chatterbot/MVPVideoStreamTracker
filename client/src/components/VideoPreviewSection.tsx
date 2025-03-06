import React, { useState, useEffect } from 'react';

interface VideoPreviewSectionProps {
  uploadedFiles: File[];
  onRemoveVideo: (index: number) => void;
  isProcessing: boolean;
  progress: number;
}

export default function VideoPreviewSection({
  uploadedFiles,
  onRemoveVideo,
  isProcessing,
  progress
}: VideoPreviewSectionProps) {
  // Create object URLs for the video files
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  
  // Format file size to human-readable format
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };
  
  // Create object URLs for the video files
  useEffect(() => {
    // Create new URL objects for current files
    const urls = uploadedFiles.map(file => URL.createObjectURL(file));
    setVideoUrls(urls);
    
    // Clean up function to revoke object URLs when component unmounts or files change
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [uploadedFiles]);
  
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
                <button 
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => onRemoveVideo(index)}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              
              {/* Video preview */}
              <div className="mt-3 rounded-radius overflow-hidden bg-black/5">
                {videoUrls[index] && (
                  <video 
                    src={videoUrls[index]}
                    className="w-full h-auto max-h-[200px] object-contain"
                    controls
                    preload="metadata"
                  />
                )}
              </div>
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
