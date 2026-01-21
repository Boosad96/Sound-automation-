import React, { useState } from 'react';
import { 
  Mic, 
  FileText, 
  Hash, 
  Search, 
  Zap, 
  Layout, 
  Eye,
  Image as ImageIcon,
  Film
} from 'lucide-react';
import GeneratorForm from './components/GeneratorForm';
import ResultCard from './components/ResultCard';
import ScriptTimeline from './components/ScriptTimeline';
import ProductionSection from './components/ProductionSection';
import StoryReader from './components/StoryReader';
import { generateVideoContent, generateStoryScript } from './services/geminiService';
import { GeneratedContent, GeneratedStory, FormData, VideoType, VoiceoverStyle, AppMode, StoryGenre, StoryDuration } from './types';

const App: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    mode: AppMode.VIDEO,
    topic: '',
    videoType: VideoType.LONG,
    voiceStyle: VoiceoverStyle.MALE_DEEP,
    storyGenre: StoryGenre.SLEEP,
    storyDuration: StoryDuration.MEDIUM,
  });

  const [videoResult, setVideoResult] = useState<GeneratedContent | null>(null);
  const [storyResult, setStoryResult] = useState<GeneratedStory | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);
    setVideoResult(null);
    setStoryResult(null);

    try {
      if (formData.mode === AppMode.VIDEO) {
        const data = await generateVideoContent(formData.topic, formData.videoType, formData.voiceStyle);
        setVideoResult(data);
      } else {
        const data = await generateStoryScript(formData.topic, formData.storyGenre, formData.storyDuration);
        setStoryResult(data);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please check your API key and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const isStoryMode = formData.mode === AppMode.STORY;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-20 font-sans selection:bg-red-500/30 selection:text-red-100">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-lg ${isStoryMode ? 'bg-gradient-to-br from-amber-600 to-amber-800' : 'bg-gradient-to-br from-red-600 to-red-800'}`}>
              T
            </div>
            <h1 className="text-xl font-bold tracking-tight">Tube<span className={isStoryMode ? 'text-amber-500' : 'text-red-500'}>Genius</span></h1>
          </div>
          <div className="text-xs text-zinc-500 font-mono hidden sm:block">
            Powered by Gemini 2.0 & Veo
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Automate Your <span className={`text-transparent bg-clip-text bg-gradient-to-r ${isStoryMode ? 'from-amber-500 to-yellow-500' : 'from-red-500 to-orange-500'}`}>{isStoryMode ? 'Audio Stories' : 'Faceless Channel'}</span>
          </h1>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
            {isStoryMode 
              ? 'Generate immersive, audiobook-quality scripts and voiceovers for relaxation, horror, and mystery.'
              : 'Generate full scene plans, viral hooks, thumbnails, and human-like voiceovers in seconds.'}
          </p>
        </div>

        <GeneratorForm 
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />

        {error && (
          <div className="max-w-2xl mx-auto mt-6 p-4 bg-red-900/20 border border-red-900/50 rounded-lg text-red-200 text-center">
            {error}
          </div>
        )}

        {/* STORY MODE RESULT */}
        {storyResult && (
           <div className="mt-16">
              <StoryReader story={storyResult} voiceStyle={formData.voiceStyle} />
           </div>
        )}

        {/* VIDEO MODE RESULT */}
        {videoResult && (
          <div className="mt-16 animate-fade-in">
            {/* 1. KEY METADATA & THUMBNAIL */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
               <div className="lg:col-span-2 text-xl font-bold text-white mb-2 flex items-center gap-2">
                <Search className="text-blue-500" /> SEO & CTR Strategy
              </div>

              {/* Viral Hook */}
              <div className="lg:col-span-2">
                <ResultCard 
                  title="Viral Hook (Must be spoken first)" 
                  content={videoResult.viralHook} 
                  icon={<Zap size={20} />} 
                />
              </div>

              {/* Thumbnail Strategy */}
              <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors">
                 <div className="flex items-center gap-2 text-zinc-100 font-semibold mb-3">
                    <ImageIcon size={20} className="text-purple-500" /> Thumbnail Concept
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-black/40 p-3 rounded-lg border border-zinc-800/50">
                        <span className="text-xs uppercase text-zinc-500 font-bold block mb-1">Text Overlay</span>
                        <p className="text-2xl font-black text-white">{videoResult.thumbnail.textOverlay}</p>
                    </div>
                    <div className="bg-black/40 p-3 rounded-lg border border-zinc-800/50">
                        <span className="text-xs uppercase text-zinc-500 font-bold block mb-1">Visual Prompt</span>
                        <p className="text-zinc-300 text-sm">{videoResult.thumbnail.imagePrompt}</p>
                    </div>
                 </div>
              </div>

              {/* SEO Title */}
              <ResultCard 
                title="SEO Title" 
                content={videoResult.seoTitle} 
                icon={<Layout size={20} />} 
              />

              {/* SEO Description */}
              <ResultCard 
                title="Description" 
                content={videoResult.seoDescription} 
                icon={<FileText size={20} />} 
              />
              
              <ResultCard 
                title="Tags" 
                content={videoResult.tags} 
                icon={<Hash size={20} />} 
                isTag={true}
              />
               <ResultCard 
                title="Stock Footage Keywords (B-Roll)" 
                content={videoResult.bRollKeywords} 
                icon={<Film size={20} />} 
                isTag={true}
              />
            </div>

            {/* 2. THE SCRIPT PLAN (TIMELINE) */}
            <div className="mb-8">
               <ScriptTimeline scenes={videoResult.scenes} />
            </div>

            {/* 3. PRODUCTION ASSETS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="lg:col-span-2 text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <Mic className="text-green-500" /> Production Assets
                </div>
                
                {/* Voiceover Script */}
                <div className="lg:col-span-2">
                    <ResultCard 
                    title={`Full Voiceover Script (${formData.voiceStyle})`} 
                    content={videoResult.voiceoverScript} 
                    icon={<FileText size={20} />} 
                    />
                </div>
            </div>

            {/* Production Section (Audio/Video Generation) */}
            <ProductionSection 
              voiceoverScript={videoResult.voiceoverScript} 
              visualDescription={videoResult.visualDescription}
              thumbnailPrompt={videoResult.thumbnail.imagePrompt}
              voiceStyle={formData.voiceStyle}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;