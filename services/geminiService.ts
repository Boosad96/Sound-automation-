import { GoogleGenAI, Type, Schema, Modality } from "@google/genai";
import { VideoType, VoiceoverStyle, GeneratedContent, GeneratedStory, StoryGenre, StoryDuration } from "../types";

// --- VIDEO SCHEMA ---
const contentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    viralHook: { type: Type.STRING, description: "The very first sentence spoken. Must be click-baity and under 5 seconds." },
    visualDescription: { type: Type.STRING, description: "A highly detailed, cinematic visual description of ONLY the viral hook scene." },
    thumbnail: {
      type: Type.OBJECT,
      properties: {
        textOverlay: { type: Type.STRING, description: "Short, punchy text (max 5 words)." },
        imagePrompt: { type: Type.STRING, description: "Description for AI image generator." },
      },
      required: ["textOverlay", "imagePrompt"],
    },
    scenes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sceneNumber: { type: Type.INTEGER },
          timestamp: { type: Type.STRING },
          visualDescription: { type: Type.STRING },
          voiceover: { type: Type.STRING },
          emotion: { type: Type.STRING },
        },
        required: ["sceneNumber", "timestamp", "visualDescription", "voiceover", "emotion"],
      },
    },
    bRollKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
    fullScript: { type: Type.STRING },
    seoTitle: { type: Type.STRING },
    seoDescription: { type: Type.STRING },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    voiceoverScript: { type: Type.STRING },
  },
  required: ["viralHook", "visualDescription", "thumbnail", "scenes", "bRollKeywords", "fullScript", "seoTitle", "seoDescription", "tags", "voiceoverScript"],
};

// --- STORY SCHEMA ---
const storySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "An engaging title for the audio story." },
    summary: { type: Type.STRING, description: "A brief synopsis of the plot." },
    genre: { type: Type.STRING },
    tone: { type: Type.STRING, description: "The atmospheric tone (e.g. 'Eerie', 'Hypnotic', 'Deep')." },
    chapters: {
      type: Type.ARRAY,
      description: "The story split into 10-15 minute narration chunks for TTS processing.",
      items: {
        type: Type.OBJECT,
        properties: {
          chapterTitle: { type: Type.STRING },
          estimatedDuration: { type: Type.STRING, description: "e.g. '12 mins'" },
          narrationText: { 
            type: Type.STRING, 
            description: "The full, word-for-word narration script. formatted for a deep, slow male voice. Must include ellipses (...) for pauses." 
          },
        },
        required: ["chapterTitle", "estimatedDuration", "narrationText"],
      },
    },
  },
  required: ["title", "summary", "genre", "tone", "chapters"],
};

// --- VIDEO GENERATION ---
export const generateVideoContent = async (
  topic: string,
  videoType: VideoType,
  voiceStyle: VoiceoverStyle
): Promise<GeneratedContent> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    You are an expert YouTube Automation Strategist.
    Task: Generate a complete "Faceless Channel" video package.
    Topic: "${topic}"
    Format: ${videoType}
    Voiceover Style: ${voiceStyle}
    Goals: High Retention, Faceless (Stock footage), Viral Hook.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: contentSchema,
      systemInstruction: "You are a world-class YouTube producer. Optimize for Watch Time.",
    },
  });

  return JSON.parse(response.text || "{}") as GeneratedContent;
};

// --- STORY GENERATION ---
export const generateStoryScript = async (
  topic: string,
  genre: StoryGenre,
  duration: StoryDuration
): Promise<GeneratedStory> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Calculate distinct structure based on duration
  let chapterCount = "5";
  if (duration === StoryDuration.MEDIUM) chapterCount = "8";
  if (duration === StoryDuration.LONG) chapterCount = "12";

  const prompt = `
    You are a professional Ghostwriter for Faceless YouTube Audio Channels (e.g., "The Dark Somnium", "Dr. Creepen").
    
    Task: Write a detailed Long-Form Audio Story Script.
    Topic: "${topic}"
    Genre: "${genre}"
    Target Duration: ${duration}
    Number of Chapters: Approx ${chapterCount}
    
    CRITICAL WRITING INSTRUCTIONS (MALE - DEEP & CALM STYLE):
    1. **Format**: This is for a single narrator. NO dialogue tags (e.g., DO NOT write "John said:", just write the spoken text).
    2. **Pacing**: The narration must be SLOW. Use ellipses (...) frequently to indicate breathing pauses for the TTS engine.
    3. **Sentences**: Keep sentences short and punchy. Avoid complex clauses.
    4. **Tone**: Hypnotic, immersive, and atmospheric.
    5. **Structure**: Split the story into chunks (Chapters) of approximately 1000-1500 words each to ensure TTS processing safety.
    
    GENRE SPECIFICS:
    - If SLEEP: Focus on repetitive, calming imagery. Boring but pleasant. No sudden shocks.
    - If HORROR: Focus on isolation, silence, and slow-building dread.
    - If MYSTERY: Noir style. Internal monologue.
    
    Output strictly valid JSON matching the schema.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview", // Using Pro for better creative writing and longer context
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: storySchema,
      systemInstruction: "You are a master storyteller designed to create scripts specifically for AI Text-to-Speech engines. You prioritize pacing tokens like '...'",
    },
  });

  return JSON.parse(response.text || "{}") as GeneratedStory;
};

// --- AUDIO GENERATION (TTS) ---

const getVoiceName = (style: VoiceoverStyle): string => {
  switch (style) {
    case VoiceoverStyle.MALE_DEEP: return 'Charon'; // Deepest, calmest male voice
    case VoiceoverStyle.FEMALE_WARM: return 'Puck'; // Warm female
    case VoiceoverStyle.NEUTRAL_DOCU: return 'Fenrir'; // Serious, authoritative
    default: return 'Charon';
  }
};

const decodeBase64ToBuffer = (base64: string): ArrayBuffer => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
};

export const createWavBlob = (pcmData: ArrayBuffer, sampleRate: number = 24000) => {
  const samples = new Int16Array(pcmData);
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); 
  view.setUint16(22, 1, true); 
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); 
  view.setUint16(32, 2, true); 
  view.setUint16(34, 16, true); 
  writeString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  const floatView = new Int16Array(buffer, 44);
  floatView.set(samples);

  return new Blob([buffer], { type: 'audio/wav' });
};

export const generateVoiceover = async (text: string, style: VoiceoverStyle): Promise<Blob> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing.");
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const voiceName = getVoiceName(style);

  // Gemini TTS has a character limit. We rely on the frontend calling this per-chapter.
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio generated. Text might be too long or filtered.");

  const pcmBuffer = decodeBase64ToBuffer(base64Audio);
  return createWavBlob(pcmBuffer, 24000);
};

// --- IMAGE GENERATION (THUMBNAIL) ---
export const generateThumbnailImage = async (prompt: string): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("API Key is missing.");
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `Create a high quality YouTube thumbnail background: ${prompt}` }],
    },
    config: { imageConfig: { aspectRatio: "16:9" } },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated by the model.");
};

// --- VIDEO GENERATION (VEO) ---
export const generateVideo = async (prompt: string): Promise<string> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    if (!hasKey && win.aistudio.openSelectKey) {
        await win.aistudio.openSelectKey();
    }
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '1080p',
      aspectRatio: '16:9'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({operation: operation});
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed or returned no URI");

  const videoRes = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  if (!videoRes.ok) throw new Error("Failed to download generated video");
  
  const videoBlob = await videoRes.blob();
  return URL.createObjectURL(videoBlob);
};