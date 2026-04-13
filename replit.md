# Video Stitcher

A web-based video stitching application that combines multiple video clips into a single file with editing controls.

## Stack

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Routing**: wouter
- **Data fetching**: TanStack Query v5
- **Video processing**: FFmpeg (server-side)

## Features

- Upload two or more video files via drag-and-drop or file picker
- Per-clip editing controls:
  - Trim (start/end time sliders)
  - Mirror (horizontal flip)
  - Flip (vertical flip)
  - Reverse playback (time reversal)
  - Mute preview / Remove audio from output
- Reorder clips (switch positions)
- Theme customizer: light/dark mode, color picker, border radius, style variant
- Download the stitched output as MP4

## Architecture

- `client/src/pages/Home.tsx` — app entry page
- `client/src/components/VideoStitcher.tsx` — top-level orchestrator; manages state
- `client/src/components/UploadSection.tsx` — file upload dropzone
- `client/src/components/VideoPreviewSection.tsx` — per-clip preview and editing UI
- `client/src/components/ResultSection.tsx` — download result display
- `client/src/components/HelpSection.tsx` — usage tips
- `client/src/components/ThemeCustomizer.tsx` — theme customization panel
- `server/routes.ts` — `/api/stitch` endpoint; builds FFmpeg filter_complex from clip settings
- `server/storage.ts` — in-memory storage (MemStorage)
- `shared/schema.ts` — shared Drizzle/Zod types

## Key Notes

- FFmpeg processes all clip settings server-side (trim, hflip, vflip, reverse, areverse, audio removal)
- Theme changes update CSS variables (`--primary`, `--radius`) and the `dark` class on `<html>`
- Theme preferences are persisted to `localStorage`
- Uploaded files and outputs are cleaned up after download
- Max file size: 500MB per video
