import React from 'react';
import { TextSegment, LoadingState } from '../types';
import { Sparkles, Info, X, BookOpen, Globe, RefreshCw, ChevronRight, Compass } from 'lucide-react';

interface SuggestionPanelProps {
  segment: TextSegment | null;
  loadingState: LoadingState;
  alternatives: string[];
  explanation: string;
  onClose: () => void;
  onSelectAlternative: (newText: string) => void;
  onRegenerate: () => void;
}

export const SuggestionPanel: React.FC<SuggestionPanelProps> = ({
  segment,
  loadingState,
  alternatives,
  explanation,
  onClose,
  onSelectAlternative,
  onRegenerate
}) => {
  if (!segment) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-[450px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 flex flex-col border-l border-gray-100">
      
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-teal-50 to-white">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Analyse & Modification</h2>
          <p className="text-xs text-teal-700 font-bold uppercase tracking-wider mt-1">
            {segment.label || "Section sélectionnée"}
          </p>
        </div>
        <button 
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        
        {/* Original Text Display */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
          <p className="text-xs text-gray-500 mb-2 font-semibold uppercase">Texte actuel</p>
          <p className="text-gray-900 font-serif italic text-lg leading-relaxed">
            "{segment.text}"
          </p>
        </div>

        {/* Static Analysis from Data (If available) */}
        {segment.analysis ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* French Analysis */}
            <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen size={16} className="text-teal-600" />
                <h3 className="text-sm font-bold text-teal-900 uppercase">Analyse Paratextuelle</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-semibold text-teal-700 block mb-0.5">Description</span>
                  <p className="text-sm text-gray-700">{segment.analysis.description}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold text-teal-700 block mb-0.5">Fonction</span>
                  <p className="text-sm text-gray-700">{segment.analysis.role}</p>
                </div>
                 {/* Usage Context Section */}
                {segment.analysis.usage && (
                    <div className="mt-3 pt-3 border-t border-teal-200/50">
                    <div className="flex items-center gap-1.5 mb-1">
                         <Compass size={14} className="text-teal-700" />
                         <span className="text-xs font-semibold text-teal-700">Quand l'utiliser ?</span>
                    </div>
                    <p className="text-sm text-gray-800 font-medium">{segment.analysis.usage}</p>
                    </div>
                )}
              </div>
            </div>

            {/* Arabic Analysis */}
            <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100 text-right" dir="rtl">
              <div className="flex items-center justify-end gap-2 mb-2">
                <h3 className="text-sm font-bold text-amber-900 uppercase">تحليل النص & متى يقال</h3>
                <Globe size={16} className="text-amber-600" />
              </div>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {segment.analysis.arabicContent}
              </p>
            </div>

          </div>
        ) : (
            // Fallback: If no static analysis object, show passed explanation (from API or generic)
            explanation && (
                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 animate-in fade-in">
                    <div className="flex items-center gap-2 mb-2">
                        <Info size={16} className="text-blue-600" />
                        <h3 className="text-sm font-bold text-blue-900 uppercase">Information</h3>
                    </div>
                    <p className="text-sm text-gray-700">{explanation}</p>
                </div>
            )
        )}

        {/* Alternatives List */}
        <div>
          <div className="flex items-center justify-between mb-4 border-t border-gray-100 pt-6">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-red-500" />
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Suggestions de Remplacement</h3>
            </div>
            {loadingState !== LoadingState.LOADING && (
                <button 
                    onClick={onRegenerate}
                    className="text-xs flex items-center gap-1 text-red-600 hover:text-red-800 transition-colors"
                >
                    <RefreshCw size={12} />
                    Régénérer IA
                </button>
            )}
          </div>

          <div className="space-y-3">
            {loadingState === LoadingState.LOADING ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 animate-pulse rounded-lg w-full"></div>
              ))
            ) : (
              alternatives.map((alt, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectAlternative(alt)}
                  className="group w-full text-left p-4 rounded-xl border border-gray-200 hover:border-red-500 hover:shadow-md hover:bg-red-50/50 transition-all duration-200 relative overflow-hidden"
                >
                  <span className="relative z-10 text-gray-700 font-medium group-hover:text-red-900">
                    {alt}
                  </span>
                  <ChevronRight className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-300 group-hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all" size={20} />
                </button>
              ))
            )}
            
            {loadingState === LoadingState.SUCCESS && alternatives.length === 0 && (
                <p className="text-sm text-gray-500 italic text-center py-4">Aucune suggestion disponible.</p>
            )}
            
             {loadingState === LoadingState.ERROR && (
                <p className="text-sm text-red-500 text-center py-4">Erreur lors du chargement des suggestions.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};