
import React from 'react';
import { useRoute } from 'wouter';

export default function VideoDetails() {
  const [, params] = useRoute('/video/:id');
  
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-4">Video Details</h1>
      <p>Video ID: {params?.id}</p>
      <div className="mt-4">
        <a href="/" className="text-blue-500 hover:underline">
          Back to Home
        </a>
      </div>
    </div>
  );
}
