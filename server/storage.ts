import { users, type User, type InsertUser } from "@shared/schema";

// Interface for storage operations
export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Additional methods that may be needed
  saveVideoStitchJob(jobData: VideoStitchJob): Promise<VideoStitchJob>;
  getVideoStitchJob(id: string): Promise<VideoStitchJob | undefined>;
}

// Video stitching job data
export interface VideoStitchJob {
  id: string;
  createdAt: Date;
  userId?: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  inputFiles: string[];
  outputFile?: string;
  error?: string;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private videoJobs: Map<string, VideoStitchJob>;
  currentId: number;

  constructor() {
    this.users = new Map();
    this.videoJobs = new Map();
    this.currentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Save a new video stitch job
  async saveVideoStitchJob(jobData: VideoStitchJob): Promise<VideoStitchJob> {
    this.videoJobs.set(jobData.id, jobData);
    return jobData;
  }

  // Get a video stitch job by ID
  async getVideoStitchJob(id: string): Promise<VideoStitchJob | undefined> {
    return this.videoJobs.get(id);
  }
}

export const storage = new MemStorage();
