import React from 'react';
import { Scene } from '../types';
import { Clock, Eye, Mic, Zap } from 'lucide-react';

interface ScriptTimelineProps {
  scenes: Scene[];
}

const ScriptTimeline: React.FC<ScriptTimelineProps> = ({ scenes }) => {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden mt-6">
      <div className="p-4 border-b border-zinc-800 bg-zinc-950/50 flex items-center justify-between">
        <h3 className="font-bold text-lg text-white flex items-center gap-2">
          <Clock className="text-red-500" size={20} /> Video Production Plan
        </h3>
        <span className="text-xs text-zinc-500 bg-zinc-900 px-2 py-1 rounded">
          {scenes.length} Scenes
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-zinc-400">
          <thead className="bg-zinc-950 uppercase font-medium text-xs text-zinc-500 border-b border-zinc-800">
            <tr>
              <th className="px-6 py-4 w-24">Time</th>
              <th className="px-6 py-4 w-1/3">
                <div className="flex items-center gap-2">
                  <Eye size={14} /> Visual
                </div>
              </th>
              <th className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <Mic size={14} /> Audio
                </div>
              </th>
              <th className="px-6 py-4 w-32">
                <div className="flex items-center gap-2">
                  <Zap size={14} /> Mood
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {scenes.map((scene) => (
              <tr key={scene.sceneNumber} className="hover:bg-zinc-800/30 transition-colors">
                <td className="px-6 py-4 font-mono text-red-400 whitespace-nowrap">
                  {scene.timestamp}
                </td>
                <td className="px-6 py-4 text-zinc-200">
                  {scene.visualDescription}
                </td>
                <td className="px-6 py-4 text-zinc-300 italic">
                  "{scene.voiceover}"
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-900/30 text-blue-300 border border-blue-800/50">
                    {scene.emotion}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ScriptTimeline;