import React, { useState, useEffect } from 'react';
import { Question } from '../types';
import { ChevronRight, CheckCircle2, Volume2, Play } from 'lucide-react';

interface Props {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (index: number) => void;
}

export const QuizInterface: React.FC<Props> = ({ 
  question, 
  questionNumber, 
  totalQuestions, 
  onAnswer 
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Reset selection when question changes
  useEffect(() => {
    setSelected(null);
    setIsPlaying(false);
    
    // Auto-play audio for listening questions if desired (optional, but better UX to require click)
  }, [question.id]);

  const handleConfirm = () => {
    if (selected !== null) {
      onAnswer(selected);
    }
  };

  const playAudio = () => {
    if ('speechSynthesis' in window) {
      setIsPlaying(true);
      const utterance = new SpeechSynthesisUtterance(question.mediaContent || question.text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9; // Slightly slower for learners
      utterance.onend = () => setIsPlaying(false);
      window.speechSynthesis.cancel(); // Stop previous
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech not supported in this browser.");
    }
  };

  const progress = ((questionNumber - 1) / totalQuestions) * 100;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 max-w-2xl mx-auto">
      {/* Progress Bar */}
      <div className="w-full mb-8">
        <div className="flex justify-between text-sm font-bold text-green-800 mb-2">
          <span>Question {questionNumber}</span>
          <span>Target: Level {question.difficultyLevel}</span>
        </div>
        <div className="h-3 w-full bg-green-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-green-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="w-full bg-white rounded-3xl shadow-xl p-6 md:p-10 border border-green-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
            <span className="text-6xl font-bold text-green-800">{questionNumber}</span>
        </div>

        <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wide mb-4">
          {question.type === 'listening' ? 'Listening' : question.type === 'image' ? 'Visual' : question.skillFocus}
        </span>

        {/* MEDIA CONTENT AREA */}
        <div className="mb-8 text-center">
          
          {question.type === 'image' && (
            <div className="text-8xl md:text-9xl mb-4 animate-bounce-subtle">
              {question.mediaContent}
            </div>
          )}

          {question.type === 'listening' && (
            <button 
              onClick={playAudio}
              className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center transition-all transform active:scale-95 shadow-lg mb-4
                ${isPlaying ? 'bg-green-100 text-green-600 border-4 border-green-500' : 'bg-green-500 text-white hover:bg-green-600'}`}
            >
              {isPlaying ? <Volume2 size={48} className="animate-pulse" /> : <Play size={48} className="ml-2" />}
            </button>
          )}

          <h2 className="text-2xl font-bold text-gray-800 leading-relaxed">
            {question.text}
          </h2>
        </div>

        {/* OPTIONS */}
        <div className="space-y-3">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => setSelected(index)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-3 group
                ${selected === index 
                  ? 'border-green-500 bg-green-50 text-green-900 shadow-md' 
                  : 'border-gray-100 hover:border-green-200 hover:bg-gray-50 text-gray-700'
                }`}
            >
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
                ${selected === index ? 'border-green-500 bg-green-500 text-white' : 'border-gray-300 group-hover:border-green-300'}`}>
                {selected === index && <CheckCircle2 size={14} />}
              </div>
              <span className="font-medium text-lg">{option}</span>
            </button>
          ))}
        </div>

        {/* NAVIGATION */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleConfirm}
            disabled={selected === null}
            className={`px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all transform
              ${selected !== null 
                ? 'bg-green-600 text-white hover:bg-green-700 hover:-translate-y-1 shadow-lg' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
          >
            Next
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};