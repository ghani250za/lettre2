import React from 'react';
import { TextSegment } from '../types';

interface LetterSegmentProps {
  segment: TextSegment;
  isActive: boolean;
  onClick: (id: string) => void;
}

export const LetterSegment: React.FC<LetterSegmentProps> = ({ segment, isActive, onClick }) => {
  if (!segment.isInteractive) {
    return <span className="text-gray-800 leading-relaxed whitespace-pre-wrap">{segment.text}</span>;
  }

  // Determine styling based on category
  const isStandard = segment.category === 'standard';
  
  const baseClasses = "relative inline-block cursor-pointer px-1.5 py-0.5 mx-0.5 rounded-md transition-all duration-200 select-none border-b-2";
  
  const variableClasses = isActive
    ? 'bg-teal-600 text-white shadow-lg transform scale-105 font-medium z-10 border-transparent'
    : 'bg-teal-50 text-teal-800 hover:bg-teal-100 border-teal-300/50';

  const standardClasses = isActive
    ? 'bg-red-600 text-white shadow-lg transform scale-105 font-medium z-10 border-transparent'
    : 'bg-red-50 text-red-800 hover:bg-red-100 border-red-300/50';

  return (
    <span
      onClick={() => onClick(segment.id)}
      className={`${baseClasses} ${isStandard ? standardClasses : variableClasses}`}
      title={isStandard ? "Structure standard réutilisable" : "Contenu variable modifiable"}
    >
      {segment.text}
      {isActive && (
        <span className="absolute -top-1 -right-1 flex h-3 w-3">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isStandard ? 'bg-red-400' : 'bg-teal-400'}`}></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
        </span>
      )}
    </span>
  );
};