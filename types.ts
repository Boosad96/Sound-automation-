export enum AppMode {
  VIDEO = 'YouTube Video',
  STORY = 'Audio Story',
}

export enum VideoType {
  LONG = 'YouTube Long Form (5-8 mins)',
  SHORTS = 'YouTube Shorts (30-60 secs)',
}

export enum StoryGenre {
  SLEEP = 'Sleep Story (Hypnotic & Relaxing)',
  HORROR = 'Horror (Creepy & Suspenseful)',
  MYSTERY = 'Mystery (Noir & Intriguing)',
  SCIFI = 'Sci-Fi (Atmospheric & Futuristic)',
}

export enum StoryDuration {
  SHORT = '30 Minutes',
  MEDIUM = '1 Hour',
  LONG = '2 Hours',
}

export enum VoiceoverStyle {
  MALE_DEEP = 'Male (Deep & Calm)',
  FEMALE_WARM = 'Female (Warm & Friendly)',
  NEUTRAL_DOCU = 'Neutral Documentary',
}

export interface Scene {
  sceneNumber: number;
  timestamp: string;
  visualDescription: string;
  voiceover: string;
  emotion: string;
}

export interface ThumbnailData {
  textOverlay: string;
  imagePrompt: string;
}

export interface GeneratedContent {
  viralHook: string;
  visualDescription: string;
  fullScript: string;
  seoTitle: string;
  seoDescription: string;
  tags: string[];
  voiceoverScript: string;
  scenes: Scene[];
  bRollKeywords: string[];
  thumbnail: ThumbnailData;
}

export interface StoryChapter {
  chapterTitle: string;
  estimatedDuration: string;
  narrationText: string;
}

export interface GeneratedStory {
  title: string;
  summary: string;
  genre: string;
  tone: string;
  chapters: StoryChapter[];
}

export interface FormData {
  mode: AppMode;
  topic: string;
  // Video specific
  videoType: VideoType;
  // Story specific
  storyGenre: StoryGenre;
  storyDuration: StoryDuration;
  // Shared
  voiceStyle: VoiceoverStyle;
}