
import React from 'react';
import VideoStitcher from "@/components/VideoStitcher";

export default function Home() {
  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 bg-background">
      <VideoStitcher username="username" />
    </div>
  );
}
