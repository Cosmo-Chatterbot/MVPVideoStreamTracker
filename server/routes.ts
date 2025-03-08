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
    fileSize: 500 * 1024 * 1024, // 500MB limit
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

  // Route to stitch videos together
  app.post('/api/stitch', upload.array('videos'), async (req: Request, res: Response) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: 'Please upload at least one video file' });
      }

      //Constructing the ffmpeg command dynamically based on the number of input files.
      let inputFiles = files.map((file) => `-i "${file.path}"`).join(' ');
      let vStreams = files.map((_, i) => `[${i}:v]`).join('');
      let aStreams = files.map((_, i) => `[${i}:a]`).join('');

      const concatFilters = files.length > 1 ? `concat=n=${files.length}:v=1:a=1[outv][outa]` : `[0:v][0:a]`;

      let filterComplex = `${vStreams}scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2${concatFilters}`;
      let outputFiles = files.map((file,index) => `-i "${file.path}"`).join(" ");

      //Generate date/time-based filename
      const dateTimeString = new Date().toISOString().replace(/[:.]/g, '-');
      const outputFile = path.join(uploadsDir, `${dateTimeString}_ministitcher.mp4`);

      const ffmpegCmd = `ffmpeg -y ${inputFiles} -filter_complex "${filterComplex}" -map "[outv]" -map "[outa]" "${outputFile}"`;

      console.log('Running FFmpeg command:', ffmpegCmd);
      try {
        const { stdout, stderr } = await execAsync(ffmpegCmd);
        if (stderr) console.log('FFmpeg stderr:', stderr);
        if (stdout) console.log('FFmpeg stdout:', stdout);
      } catch (error) {
        console.error('FFmpeg execution error:', error);
        throw error;
      }

      // Set response headers for file download
      res.setHeader('Content-Disposition', `attachment; filename="${path.basename(outputFile)}"`);
      res.setHeader('Content-Type', 'video/mp4');

      // Stream the file to client
      const fileStream = fs.createReadStream(outputFile);
      fileStream.pipe(res);

      // Cleanup function to delete temporary files after sending response
      fileStream.on('close', () => {
        try {
          files.forEach(file => fs.unlinkSync(file.path));
          fs.unlinkSync(outputFile);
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