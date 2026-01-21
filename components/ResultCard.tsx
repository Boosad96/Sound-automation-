import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface ResultCardProps {
  title: string;
  content: string | string[];
  icon: React.ReactNode;
  isTag?: boolean;
}

const ResultCard: React.FC<ResultCardProps> = ({ title, content, icon, isTag = false }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const textToCopy = Array.isArray(content) ? content.join(', ') : content;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors duration-300">
      <div className="flex items-center justify-between p-4 border-b border-zinc-800/50 bg-zinc-900/50">
        <div className="flex items-center gap-2 text-zinc-100 font-semibold">
          <span className="text-red-500">{icon}</span>
          {title}
        </div>
        <button
          onClick={handleCopy}
          className="text-zinc-500 hover:text-white transition-colors p-1 rounded-md hover:bg-zinc-800"
          title="Copy to clipboard"
        >
          {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
        </button>
      </div>
      
      <div className="p-5">
        {isTag && Array.isArray(content) ? (
          <div className="flex flex-wrap gap-2">
            {content.map((tag, idx) => (
              <span 
                key={idx} 
                className="bg-zinc-800 text-zinc-300 px-3 py-1 rounded-full text-sm border border-zinc-700/50"
              >
                #{tag.replace(/^#/, '')}
              </span>
            ))}
          </div>
        ) : (
          <div className="whitespace-pre-wrap text-zinc-300 leading-relaxed text-sm md:text-base font-light">
            {typeof content === 'string' ? content : content.join(', ')}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultCard;
