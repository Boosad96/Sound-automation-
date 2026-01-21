import React, { useState } from 'react';
import { Play, Download, Loader2, Music, Copy, Clock, BookOpen, Volume2 } from 'lucide-react';
import { GeneratedStory, StoryChapter, VoiceoverStyle } from '../types';
import { generateVoiceover } from '../services/geminiService';

interface StoryReaderProps {
  story: GeneratedStory;
  voiceStyle: VoiceoverStyle;
}

const ChapterCard: React.FC<{ 
    chapter: StoryChapter; 
    index: number; 
    voiceStyle: VoiceoverStyle 
}> = ({ chapter, index, voiceStyle }) => {
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerateAudio = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const blob = await generateVoiceover(chapter.narrationText, voiceStyle);
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden mb-8 shadow-lg">
            <div className="bg-zinc-950/80 p-5 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">Part {index + 1}</span>
                    <h3 className="text-xl font-bold text-zinc-100">{chapter.chapterTitle}</h3>
                    <div className="flex items-center gap-3 text-xs text-zinc-500 mt-2 font-mono">
                        <span className="flex items-center gap-1"><Clock size={12} /> {chapter.estimatedDuration}</span>
                        <span className="flex items-center gap-1"><Volume2 size={12} /> {chapter.narrationText.split(' ').length} words</span>
                    </div>
                </div>
                
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => navigator.clipboard.writeText(chapter.narrationText)}
                        className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                        title="Copy Script"
                    >
                        <Copy size={20} />
                    </button>
                </div>
            </div>

            <div className="p-6 md:p-8">
                {/* Script Display */}
                <div className="prose prose-invert prose-lg max-w-none font-serif leading-relaxed text-zinc-300">
                    <p className="whitespace-pre-wrap">{chapter.narrationText}</p>
                </div>

                {/* Audio Generation Section */}
                <div className="mt-8 pt-6 border-t border-zinc-800 flex flex-col items-center justify-center gap-4 bg-zinc-950/30 rounded-lg p-4">
                    {error && <div className="text-red-400 text-sm">{error}</div>}
                    
                    {!audioUrl ? (
                        <div className="w-full flex flex-col items-center">
                            <p className="text-sm text-zinc-500 mb-3">Generate Audio for this part ({chapter.estimatedDuration})</p>
                            <button
                                onClick={handleGenerateAudio}
                                disabled={isLoading}
                                className={`w-full max-w-md flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                                    isLoading 
                                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                    : 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-900/20'
                                }`}
                            >
                                {isLoading ? (
                                    <><Loader2 size={18} className="animate-spin" /> Generating Speech...</>
                                ) : (
                                    <><Music size={18} /> Generate Audio File</>
                                )}
                            </button>
                        </div>
                    ) : (
                        <div className="w-full space-y-3">
                             <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
                                <span>Generated Audio</span>
                                <span className="text-green-500">Ready</span>
                             </div>
                            <audio controls src={audioUrl} className="w-full h-12 rounded-md" />
                            <div className="flex justify-end">
                                <a 
                                    href={audioUrl} 
                                    download={`story_part_${index + 1}.wav`}
                                    className="flex items-center gap-2 text-sm text-amber-500 hover:text-amber-400 font-medium transition-colors"
                                >
                                    <Download size={16} /> Download WAV
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const StoryReader: React.FC<StoryReaderProps> = ({ story, voiceStyle }) => {
  return (
    <div className="animate-fade-in space-y-8 max-w-4xl mx-auto">
        <div className="text-center space-y-6 mb-12 bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800">
            <div className="inline-flex items-center justify-center p-4 bg-amber-500/10 rounded-full text-amber-500 mb-2">
                <BookOpen size={40} />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white tracking-tight">{story.title}</h1>
            <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">"{story.summary}"</p>
            
            <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-medium">
                <span className="px-4 py-1.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 uppercase tracking-wide text-xs">{story.genre}</span>
                <span className="px-4 py-1.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 uppercase tracking-wide text-xs">{story.tone}</span>
                <span className="px-4 py-1.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 uppercase tracking-wide text-xs">{voiceStyle}</span>
            </div>
        </div>

        <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <h2 className="text-xl font-bold text-zinc-200">Narration Script & Audio</h2>
                <span className="text-sm text-zinc-500">{story.chapters.length} Parts</span>
            </div>
            
            {story.chapters.map((chapter, idx) => (
                <ChapterCard 
                    key={idx} 
                    chapter={chapter} 
                    index={idx} 
                    voiceStyle={voiceStyle} 
                />
            ))}
        </div>
    </div>
  );
};

export default StoryReader;