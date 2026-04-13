import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import { promisify } from "util";

const upload = multer({
  dest: "uploads/",
  fileFilter: (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Only video files are allowed"));
    }
  },
  limits: { fileSize: 500 * 1024 * 1024 },
});

const execAsync = promisify(exec);

interface ClipSettings {
  startTime: number;
  endTime: number;
  mirrored: boolean;
  reversed: boolean;
  playReversed: boolean;
  noAudio: boolean;
}

function buildFilterComplex(files: Express.Multer.File[], clipSettingsArray: ClipSettings[]) {
  const filterParts: string[] = [];
  const vLabels: string[] = [];
  const aLabels: string[] = [];

  files.forEach((_, i) => {
    const s = clipSettingsArray[i] || ({} as ClipSettings);
    const startTime = s.startTime ?? 0;
    const endTime = s.endTime ?? 0;
    const mirrored = s.mirrored ?? false;
    const reversed = s.reversed ?? false;
    const playReversed = s.playReversed ?? false;
    const noAudio = s.noAudio ?? false;

    const hasTrim = startTime > 0 || endTime > 0;
    const trimDuration = endTime > startTime ? endTime - startTime : null;

    // --- Video chain ---
    const vFilters: string[] = [];
    if (hasTrim) {
      const trimPart = endTime > 0
        ? `trim=start=${startTime}:end=${endTime}`
        : `trim=start=${startTime}`;
      vFilters.push(`${trimPart},setpts=PTS-STARTPTS`);
    }
    vFilters.push("scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2");
    if (mirrored) vFilters.push("hflip");
    if (reversed) vFilters.push("vflip");
    if (playReversed) vFilters.push("reverse");

    const vLabel = `v${i}`;
    filterParts.push(`[${i}:v]${vFilters.join(",")}[${vLabel}]`);
    vLabels.push(`[${vLabel}]`);

    // --- Audio chain ---
    const aLabel = `a${i}`;
    if (noAudio) {
      const silenceDur = trimDuration ?? 3600;
      filterParts.push(`anullsrc=channel_layout=stereo:sample_rate=44100,atrim=duration=${silenceDur}[${aLabel}]`);
    } else {
      const aFilters: string[] = [];
      if (hasTrim) {
        const atrimPart = endTime > 0
          ? `atrim=start=${startTime}:end=${endTime}`
          : `atrim=start=${startTime}`;
        aFilters.push(`${atrimPart},asetpts=PTS-STARTPTS`);
      }
      if (playReversed) aFilters.push("areverse");

      if (aFilters.length > 0) {
        filterParts.push(`[${i}:a]${aFilters.join(",")}[${aLabel}]`);
      } else {
        filterParts.push(`[${i}:a]aformat=sample_fmts=s16:sample_rates=44100:channel_layouts=stereo[${aLabel}]`);
      }
    }
    aLabels.push(`[${aLabel}]`);
  });

  let filterComplex: string;
  let mapArgs: string;

  if (files.length > 1) {
    const concatInputs = vLabels.map((v, i) => `${v}${aLabels[i]}`).join("");
    filterParts.push(`${concatInputs}concat=n=${files.length}:v=1:a=1[outv][outa]`);
    filterComplex = filterParts.join(";");
    mapArgs = `-map "[outv]" -map "[outa]"`;
  } else {
    filterComplex = filterParts.join(";");
    const vLabel = vLabels[0].slice(1, -1);
    const aLabel = aLabels[0].slice(1, -1);
    mapArgs = `-map "[${vLabel}]" -map "[${aLabel}]"`;
  }

  return { filterComplex, mapArgs };
}

export async function registerRoutes(app: Express): Promise<Server> {
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  app.post("/api/stitch", upload.array("videos"), async (req: Request, res: Response) => {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ message: "Please upload at least one video file" });
    }

    let clipSettingsArray: ClipSettings[] = [];
    if (req.body.clipSettings) {
      try {
        clipSettingsArray = JSON.parse(req.body.clipSettings);
      } catch (e) {
        console.error("Failed to parse clip settings:", e);
      }
    }

    const dateTimeString = new Date().toISOString().replace(/[:.]/g, "-");
    const outputFile = path.join(uploadsDir, `${dateTimeString}_stitched.mp4`);

    const inputArgs = files.map((f) => `-i "${f.path}"`).join(" ");
    const { filterComplex, mapArgs } = buildFilterComplex(files, clipSettingsArray);
    const ffmpegCmd = `ffmpeg -y ${inputArgs} -filter_complex "${filterComplex}" ${mapArgs} "${outputFile}"`;

    console.log("Running FFmpeg command:", ffmpegCmd);

    try {
      const { stderr } = await execAsync(ffmpegCmd);
      if (stderr) console.log("FFmpeg stderr:", stderr);
    } catch (error) {
      console.error("FFmpeg execution error:", error);
      files.forEach((f) => { try { fs.unlinkSync(f.path); } catch {} });
      return res.status(500).json({ message: "Error processing videos. Check that your files are valid video formats." });
    }

    res.setHeader("Content-Disposition", `attachment; filename="${path.basename(outputFile)}"`);
    res.setHeader("Content-Type", "video/mp4");

    const fileStream = fs.createReadStream(outputFile);
    fileStream.pipe(res);

    fileStream.on("close", () => {
      files.forEach((f) => { try { fs.unlinkSync(f.path); } catch {} });
      try { fs.unlinkSync(outputFile); } catch {}
    });

    fileStream.on("error", (err) => {
      console.error("Stream error:", err);
      files.forEach((f) => { try { fs.unlinkSync(f.path); } catch {} });
      try { fs.unlinkSync(outputFile); } catch {}
    });
  });

  app.get("/api/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "ok" });
  });

  const httpServer = createServer(app);
  return httpServer;
}
