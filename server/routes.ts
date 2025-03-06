import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import { promisify } from "util";

// We won't need to extend the Express Request interface as multer already does this
// The type definitions for multer provide the files property on Request objects

// Setup file storage for uploaded videos
const upload = multer({
  dest: 'uploads/',
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Accept only video files
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  },
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  }
});

// Promisify exec to use with async/await
const execAsync = promisify(exec);

export async function registerRoutes(app: Express): Promise<Server> {
  // Create uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Route to stitch two videos together
  app.post('/api/stitch', upload.array('videos', 2), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length !== 2) {
        return res.status(400).json({ message: 'Please upload exactly 2 video files' });
      }
      const file1 = files[0].path;
      const file2 = files[1].path;

      // Generate date/time-based filename
      const dateTimeString = new Date()
        .toISOString()
        .replace(/[:.]/g, '-'); // Replace colons and dots for safe filename
      const outputFile = path.join(uploadsDir, `${dateTimeString}_ministitcher.mp4`);

      // Create a temporary concat file
      const concatFilePath = path.join(uploadsDir, 'concat.txt');
      fs.writeFileSync(concatFilePath, `file '${file1}'\nfile '${file2}'`);
      
      // Build FFmpeg command for joining videos using the concat demuxer
      const ffmpegCmd = `ffmpeg -y -f concat -safe 0 -i "${concatFilePath}" -c copy "${outputFile}"`;

      // Execute FFmpeg command
      await execAsync(ffmpegCmd);

      // Set response headers for file download
      res.setHeader('Content-Disposition', `attachment; filename="${path.basename(outputFile)}"`);
      res.setHeader('Content-Type', 'video/mp4');

      // Stream the file to client
      const fileStream = fs.createReadStream(outputFile);
      fileStream.pipe(res);

      // Cleanup function to delete temporary files after sending response
      fileStream.on('close', () => {
        try {
          fs.unlinkSync(file1);
          fs.unlinkSync(file2);
          fs.unlinkSync(outputFile);
          fs.unlinkSync(concatFilePath);
        } catch (err) {
          console.error('Error cleaning up files:', err);
        }
      });

    } catch (error) {
      console.error('Error processing videos:', error);
      return res.status(500).json({ message: 'Error processing videos' });
    }
  });

  // Health check route
  app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  const httpServer = createServer(app);
  return httpServer;
}
