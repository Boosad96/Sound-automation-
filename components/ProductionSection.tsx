import React, { useState } from 'react';
import { Play, Download, Video, Mic, Loader2, Music, Image as ImageIcon } from 'lucide-react';
import { VoiceoverStyle } from '../types';
import { generateVoiceover, generateVideo, generateThumbnailImage } from '../services/geminiService';

interface ProductionSectionProps {
  voiceoverScript: string;
  visualDescription: string;
  thumbnailPrompt: string;
  voiceStyle: VoiceoverStyle;
}

const ProductionSection: React.FC<ProductionSectionProps> = ({ 
  voiceoverScript, 
  visualDescription, 
  thumbnailPrompt,
  voiceStyle 
}) => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [isGeneratingThumb, setIsGeneratingThumb] = useState(false);
  
  const [error, setError] = useState<string | null>(null);

  const handleGenerateAudio = async () => {
    setIsGeneratingAudio(true);
    setError(null);
    try {
      const blob = await generateVoiceover(voiceoverScript, voiceStyle);
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (e: any) {
      setError("Audio generation failed: " + e.message);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleGenerateVideo = async () => {
    setIsGeneratingVideo(true);
    setError(null);
    try {
      const url = await generateVideo(visualDescription);
      setVideoUrl(url);
    } catch (e: any) {
      setError("Video generation failed: " + e.message);
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleGenerateThumbnail = async () => {
    setIsGeneratingThumb(true);
    setError(null);
    try {
      const url = await generateThumbnailImage(thumbnailPrompt);
      setThumbnailUrl(url);
    } catch (e: any) {
      setError("Thumbnail generation failed: " + e.message);
    } finally {
      setIsGeneratingThumb(false);
    }
  };

  return (
    <div className="mt-8 p-6 bg-zinc-900 border border-zinc-800 rounded-2xl animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Video className="text-red-500" />
        <h2 className="text-2xl font-bold text-white">Production Studio</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* AUDIO SECTION */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-zinc-200 flex items-center gap-2">
              <Mic size={18} /> Voiceover
            </h3>
            {audioUrl && (
              <a 
                href={audioUrl} 
                download="voiceover.wav"
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
              >
                <Download size={14} /> WAV
              </a>
            )}
          </div>
          
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 min-h-[160px] flex flex-col items-center justify-center">
            {audioUrl ? (
              <div className="w-full">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 animate-pulse">
                     <Music size={32} />
                  </div>
                </div>
                <audio controls src={audioUrl} className="w-full h-10 rounded-lg" />
              </div>
            ) : (
              <div className="text-center text-zinc-500 text-sm">
                <p>Gemini 2.5 Flash TTS</p>
                <p className="text-xs opacity-60 mt-1">Style: {voiceStyle}</p>
              </div>
            )}
          </div>

          <button
            onClick={handleGenerateAudio}
            disabled={isGeneratingAudio}
            className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${
              isGeneratingAudio 
                ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed'
                : 'bg-zinc-100 hover:bg-white text-zinc-900'
            }`}
          >
            {isGeneratingAudio ? (
              <><Loader2 className="animate-spin" size={18} /> Generating...</>
            ) : (
              <><Play size={18} fill="currentColor" /> Generate Audio</>
            )}
          </button>
        </div>

        {/* THUMBNAIL SECTION */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-zinc-200 flex items-center gap-2">
              <ImageIcon size={18} /> Thumbnail
            </h3>
            {thumbnailUrl && (
              <a 
                href={thumbnailUrl} 
                download="thumbnail.png"
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
              >
                <Download size={14} /> PNG
              </a>
            )}
          </div>

          <div className="bg-zinc-950 p-1 rounded-xl border border-zinc-800 min-h-[160px] flex flex-col items-center justify-center overflow-hidden">
            {thumbnailUrl ? (
              <img src={thumbnailUrl} alt="Generated Thumbnail" className="w-full h-full rounded-lg object-cover aspect-video" />
            ) : (
              <div className="text-center text-zinc-500 text-sm p-4">
                 <p>Gemini 2.5 Flash Image</p>
                 <p className="text-xs opacity-60 mt-1">16:9 Aspect Ratio</p>
              </div>
            )}
          </div>

          <button
            onClick={handleGenerateThumbnail}
            disabled={isGeneratingThumb}
            className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${
              isGeneratingThumb 
                ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700 text-white'
            }`}
          >
            {isGeneratingThumb ? (
              <><Loader2 className="animate-spin" size={18} /> Generating...</>
            ) : (
              <><ImageIcon size={18} /> Generate Image</>
            )}
          </button>
        </div>

        {/* VIDEO SECTION */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-zinc-200 flex items-center gap-2">
              <Video size={18} /> Video Intro
            </h3>
            {videoUrl && (
              <a 
                href={videoUrl} 
                download="intro_visual.mp4"
                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
              >
                <Download size={14} /> MP4
              </a>
            )}
          </div>

          <div className="bg-zinc-950 p-1 rounded-xl border border-zinc-800 min-h-[160px] flex flex-col items-center justify-center overflow-hidden relative">
            {videoUrl ? (
              <video controls src={videoUrl} className="w-full h-full rounded-lg object-cover aspect-video" />
            ) : (
              <div className="text-center text-zinc-500 text-sm p-4">
                <p>Veo 3.1 1080p</p>
                <p className="text-xs text-yellow-600/80 mt-2 bg-yellow-900/10 p-2 rounded">
                  Paid API Key Required
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleGenerateVideo}
            disabled={isGeneratingVideo}
            className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${
              isGeneratingVideo 
                ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            {isGeneratingVideo ? (
              <><Loader2 className="animate-spin" size={18} /> Creating (~1m)...</>
            ) : (
              <><Video size={18} /> Generate Video</>
            )}
          </button>
        </div>
      </div>
      
      {error && (
        <div className="mt-4 p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-red-300 text-sm text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default ProductionSection;