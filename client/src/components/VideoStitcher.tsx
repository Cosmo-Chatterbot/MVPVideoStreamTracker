import { useState } from "react";
import UploadSection from "./UploadSection";
import VideoPreviewSection from "./VideoPreviewSection";
import ResultSection from "./ResultSection";
import HelpSection from "./HelpSection";
import ThemeCustomizer from "./ThemeCustomizer";

interface VideoStitcherProps {
  username: string;
}

// Define the clip settings to be sent to the backend
export interface VideoClipSettings {
  startTime: number;
  endTime: number;
  mirrored: boolean;
}

export default function VideoStitcher({ username }: VideoStitcherProps) {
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
    // Limit to 2 files total
    const availableSlots = 2 - uploadedFiles.length;
    const filesToAdd = files.slice(0, availableSlots);
    
    if (filesToAdd.length > 0) {
      setUploadedFiles([...uploadedFiles, ...filesToAdd]);
    }
  };

  const handleRemoveVideo = (index: number) => {
    if (index === -1) {
      // Special case: switch positions
      if (uploadedFiles.length === 2) {
        // Swap the files
        const newFiles = [uploadedFiles[1], uploadedFiles[0]];
        setUploadedFiles(newFiles);
        
        // Swap the clip settings too if they exist
        if (clipSettings.length === 2) {
          const newClipSettings = [clipSettings[1], clipSettings[0]];
          setClipSettings(newClipSettings);
        }
      }
    } else {
      // Regular remove functionality
      const newFiles = [...uploadedFiles];
      newFiles.splice(index, 1);
      setUploadedFiles(newFiles);
      
      // Also update clip settings
      const newClipSettings = [...clipSettings];
      newClipSettings.splice(index, 1);
      setClipSettings(newClipSettings);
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
  
  // Handle clip settings change from the VideoPreviewSection
  const handleClipSettingsChange = (index: number, settings: VideoClipSettings) => {
    setClipSettings(prev => {
      const newSettings = [...prev];
      newSettings[index] = settings;
      return newSettings;
    });
  };

  const startStitchingProcess = async () => {
    if (uploadedFiles.length !== 2) return;
    
    setIsProcessing(true);
    setProgress(0);
    
    // Create form data for upload
    const formData = new FormData();
    uploadedFiles.forEach((file, index) => formData.append('videos', file));
    
    // Add clip settings to the form data if available
    if (clipSettings.length === 2) {
      // Add settings for each clip as JSON
      formData.append('clipSettings', JSON.stringify(clipSettings));
    }
    
    // Fake progress updates
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 5;
      });
    }, 300);
    
    try {
      // Upload to server for processing
      const response = await fetch('/api/stitch', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Error stitching videos');
      }
      
      // Complete the progress
      clearInterval(progressInterval);
      setProgress(100);
      
      // Get the result data
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      
      // Get filename from Content-Disposition header if available
      let filename = 'stitched_video.mp4';
      const contentDisposition = response.headers.get('Content-Disposition');
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1];
        }
      }
      
      // Set output file information
      setOutputFile({
        name: filename,
        size: `${(blob.size / (1024 * 1024)).toFixed(1)} MB`,
        url
      });
      
      // Reset state for new uploads
      setUploadedFiles([]);
      setIsProcessing(false);
    } catch (error) {
      console.error('Error:', error);
      clearInterval(progressInterval);
      setIsProcessing(false);
      setProgress(0);
      // You could add toast error notification here
    }
  };
  
  const handleDownload = () => {
    if (!outputFile) return;
    
    const link = document.createElement('a');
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
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setShowThemeCustomizer(!showThemeCustomizer)}
              className="bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1 rounded-full text-sm font-medium flex items-center"
              title="Customize app theme"
            >
              <i className="fas fa-palette mr-2"></i>
              Theme
            </button>
            <span className="bg-primary/10 text-primary-foreground px-3 py-1 rounded-full text-sm font-medium">
              <i className="fas fa-user mr-2"></i>
              {username}
            </span>
          </div>
        </div>
        <p className="text-muted-foreground">Join two videos into a single file with our easy-to-use stitching tool.</p>
      </div>
      
      {/* Theme Customizer */}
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
import React, { useState } from 'react';
import VideoPreviewSection from './VideoPreviewSection';

export default function VideoStitcher() {
  const [selectedVideo, setSelectedVideo] = useState<string | undefined>(undefined);
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSelectedVideo(url);
    }
  };
  
  return (
    <div className="container mx-auto py-4">
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload Video
        </label>
        <input
          type="file"
          accept="video/*"
          onChange={handleFileUpload}
          className="block w-full text-sm text-gray-500
                   file:mr-4 file:py-2 file:px-4
                   file:rounded-md file:border-0
                   file:text-sm file:font-semibold
                   file:bg-blue-50 file:text-blue-700
                   hover:file:bg-blue-100"
        />
      </div>
      
      <VideoPreviewSection videoUrl={selectedVideo} />
    </div>
  );
}
