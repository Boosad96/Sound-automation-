import React from 'react';
import { Loader2, Wand2, Youtube, BookHeadphones, LayoutTemplate } from 'lucide-react';
import { VideoType, VoiceoverStyle, FormData, AppMode, StoryGenre, StoryDuration } from '../types';

interface GeneratorFormProps {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  onSubmit: () => void;
  isLoading: boolean;
}

const GeneratorForm: React.FC<GeneratorFormProps> = ({
  formData,
  setFormData,
  onSubmit,
  isLoading,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleModeChange = (mode: AppMode) => {
    setFormData(prev => ({ ...prev, mode }));
  };

  const isStoryMode = formData.mode === AppMode.STORY;

  return (
    <div className="w-full max-w-2xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl overflow-hidden">
      
      {/* Mode Switcher Tabs */}
      <div className="flex border-b border-zinc-800">
        <button
          onClick={() => handleModeChange(AppMode.VIDEO)}
          className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-colors ${
            !isStoryMode ? 'bg-zinc-800/50 text-white border-b-2 border-red-500' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/30'
          }`}
        >
          <Youtube size={20} /> Video Automation
        </button>
        <button
          onClick={() => handleModeChange(AppMode.STORY)}
          className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-colors ${
            isStoryMode ? 'bg-zinc-800/50 text-white border-b-2 border-amber-500' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/30'
          }`}
        >
          <BookHeadphones size={20} /> Audio Story
        </button>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        <div className="flex items-center gap-3">
            {isStoryMode ? (
                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                    <BookHeadphones size={24} />
                </div>
            ) : (
                <div className="p-2 bg-red-500/10 rounded-lg text-red-500">
                    <LayoutTemplate size={24} />
                </div>
            )}
            <h2 className="text-xl font-bold text-white tracking-tight">
                {isStoryMode ? 'Create Audio Story Script' : 'Create Video Script'}
            </h2>
        </div>

        {/* Topic Input */}
        <div className="space-y-2">
          <label htmlFor="topic" className="block text-sm font-medium text-zinc-400">
            {isStoryMode ? 'Story Topic / Premise' : 'Video Topic'}
          </label>
          <input
            id="topic"
            name="topic"
            type="text"
            required
            placeholder={isStoryMode ? "e.g., A detective wakes up on a spaceship..." : "e.g., The History of Ancient Rome"}
            value={formData.topic}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 focus:ring-2 focus:ring-zinc-600 focus:border-transparent outline-none transition-all placeholder:text-zinc-600"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Conditional Inputs */}
          {isStoryMode ? (
             <>
                <div className="space-y-2">
                    <label htmlFor="storyGenre" className="block text-sm font-medium text-zinc-400">
                    Category
                    </label>
                    <div className="relative">
                    <select
                        id="storyGenre"
                        name="storyGenre"
                        value={formData.storyGenre}
                        onChange={handleChange}
                        className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-amber-600 outline-none"
                    >
                        {Object.values(StoryGenre).map((genre) => (
                        <option key={genre} value={genre}>{genre}</option>
                        ))}
                    </select>
                    </div>
                </div>
                <div className="space-y-2">
                    <label htmlFor="storyDuration" className="block text-sm font-medium text-zinc-400">
                    Target Duration
                    </label>
                    <div className="relative">
                    <select
                        id="storyDuration"
                        name="storyDuration"
                        value={formData.storyDuration}
                        onChange={handleChange}
                        className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-amber-600 outline-none"
                    >
                        {Object.values(StoryDuration).map((d) => (
                        <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                    </div>
                </div>
             </>
          ) : (
             <div className="space-y-2 md:col-span-2">
                <label htmlFor="videoType" className="block text-sm font-medium text-zinc-400">
                Video Format
                </label>
                <div className="relative">
                <select
                    id="videoType"
                    name="videoType"
                    value={formData.videoType}
                    onChange={handleChange}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-red-600 outline-none"
                >
                    {Object.values(VideoType).map((type) => (
                    <option key={type} value={type}>{type}</option>
                    ))}
                </select>
                </div>
             </div>
          )}

          {/* Voiceover Style - Always Visible */}
          <div className="space-y-2 md:col-span-2">
            <label htmlFor="voiceStyle" className="block text-sm font-medium text-zinc-400">
              Voice Style
            </label>
            <div className="relative">
              <select
                id="voiceStyle"
                name="voiceStyle"
                value={formData.voiceStyle}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 rounded-lg px-4 py-3 appearance-none focus:ring-2 focus:ring-zinc-600 outline-none"
              >
                {Object.values(VoiceoverStyle).map((style) => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={onSubmit}
          disabled={isLoading || !formData.topic.trim()}
          className={`w-full flex items-center justify-center gap-2 font-bold py-4 rounded-lg transition-all transform active:scale-[0.98] ${
            isLoading || !formData.topic.trim()
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              : isStoryMode 
                ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-900/20'
                : 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-900/20'
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              {isStoryMode ? 'Writing Story Script...' : 'Generating Script...'}
            </>
          ) : (
            <>
              <Wand2 size={20} />
              {isStoryMode ? 'Generate Audio Story Script' : 'Generate Video Package'}
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default GeneratorForm;