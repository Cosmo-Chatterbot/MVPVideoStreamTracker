
# Video Stitcher App

A web application that allows users to easily join multiple video files together with advanced editing capabilities.

## Features

- **Upload Multiple Videos**: Upload any number of video files (up to 500MB total)
- **Video Preview**: Preview each uploaded video before stitching
- **Trim Videos**: Set start and end points for each video clip
- **Audio Controls**: Toggle mute or remove audio entirely from clips
- **Special Effects**:
  - **Mirror**: Reflect video horizontally (along the y-axis)
  - **Flip**: Reflect video vertically (along the x-axis)
  - **Reverse Playback**: Play videos backward
- **Clip Management**: Remove unwanted clips from the sequence
- **Custom Ordering**: Arrange clips in your preferred order
- **Download Result**: Get the final stitched video as a single file

## Tech Stack

- **Frontend**: React with TypeScript, Tailwind CSS, Radix UI components
- **Backend**: Express.js (Node.js)
- **Video Processing**: FFmpeg
- **Development**: Vite

## Getting Started

### Prerequisites

- Node.js (v14+)
- FFmpeg must be installed on the server

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Start the development server:
   ```
   npm run dev
   ```
4. Open your browser and navigate to http://localhost:5000

## Usage

1. **Upload Videos**: Click the upload area or drag and drop video files
2. **Edit Each Clip**: Use the preview section to:
   - Trim start/end points using the sliders
   - Toggle audio options (mute/remove)
   - Apply mirror/flip effects
   - Enable reverse playback
   - Delete unwanted clips
3. **Stitch Videos**: Click the "Stitch Videos" button
4. **Download**: Once processing is complete, download your stitched video

## Theme Customization

The app includes a theme customizer that allows you to:
- Change the primary color
- Adjust the border radius
- Toggle between light and dark modes

## Deployment

The application is configured for deployment on Replit. The deployment process is handled automatically when you push changes to the main branch.

## License

[Your chosen license]

## Acknowledgments

- FFmpeg for video processing capabilities
- Replit for hosting and deployment
