import VideoStitcher from "@/components/VideoStitcher";

export default function Home() {
  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 bg-background">
      <VideoStitcher username="username" />
    </div>
  );
}
import React from 'react';

export default function Home() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-4">Video Stitcher</h1>
      <p className="mb-4">Welcome to the Video Stitcher application!</p>
    </div>
  );
}
