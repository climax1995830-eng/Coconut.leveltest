import React from 'react';
import { AssessmentResult, BookRecommendation, AnswerHistory } from '../types';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer
} from 'recharts';
import { BookOpen, Star, GraduationCap, RefreshCw, AlertCircle, Volume2, Image as ImageIcon } from 'lucide-react';

interface Props {
  result: AssessmentResult;
  studentName: string;
  history: AnswerHistory[];
  onRestart: () => void;
}

export const ResultsDashboard: React.FC<Props> = ({ result, studentName, history, onRestart }) => {
  const chartData = [
    { subject: 'Grammar', A: result.metrics.grammar, fullMark: 100 },
    { subject: 'Vocab', A: result.metrics.vocabulary, fullMark: 100 },
    { subject: 'Reading', A: result.metrics.comprehension, fullMark: 100 },
    { subject: 'Listening', A: result.metrics.listening || 50, fullMark: 100 },
  ];

  const getLevelColor = (level: number) => {
    if (level < 3) return 'text-blue-500';
    if (level < 7) return 'text-green-500';
    return 'text-purple-500';
  };

  const wrongAnswers = history.filter(h => !h.isCorrect);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="bg-white rounded-3xl shadow-sm p-8 text-center border-b-4 border-green-500">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Assessment Complete!</h1>
          <p className="text-gray-500">Great job, <span className="font-bold text-green-600">{studentName}</span></p>
          
          <div className="mt-8 mb-4 relative inline-block">
            <div className="w-40 h-40 rounded-full border-8 border-slate-100 flex flex-col items-center justify-center bg-white mx-auto">
               <span className="text-gray-400 text-xs uppercase tracking-widest font-bold">Level</span>
               <span className={`text-5xl font-extrabold ${getLevelColor(result.assessedLevel)}`}>
                 {result.assessedLevel}
               </span>
               <span className="text-gray-400 text-xs mt-1">OUT OF 10</span>
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800">{result.levelDescription}</h2>
        </div>

        {/* Metrics & Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <GraduationCap className="text-green-500" />
              Skill Breakdown
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{fill: '#64748b', fontSize: 12}} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                  <Radar
                    name={studentName}
                    dataKey="A"
                    stroke="#22c55e"
                    strokeWidth={3}
                    fill="#22c55e"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Star className="text-yellow-500" />
              Detailed Feedback
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-green-700 uppercase tracking-wide mb-2">Strengths (優點)</h4>
                <div className="flex flex-col gap-2">
                  {result.strengths.map((s, i) => (
                    <span key={i} className="px-3 py-2 bg-green-50 text-green-800 text-sm rounded-lg border border-green-100">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-bold text-red-500 uppercase tracking-wide mb-2">Areas to Improve (改進建議)</h4>
                <div className="flex flex-col gap-2">
                  {result.weaknesses.map((w, i) => (
                    <span key={i} className="px-3 py-2 bg-red-50 text-red-800 text-sm rounded-lg border border-red-100">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Study Advice */}
        <div className="bg-white rounded-3xl shadow-sm p-8 border-l-8 border-blue-400">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Teacher's Advice (老師建議)</h3>
          <p className="text-gray-600 leading-relaxed whitespace-pre-line">
            {result.studyAdvice}
          </p>
        </div>

        {/* Review Wrong Answers */}
        {wrongAnswers.length > 0 && (
          <div className="bg-white rounded-3xl shadow-sm p-8 border-l-8 border-red-400">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <AlertCircle className="text-red-500" />
              Review Incorrect Answers (錯誤題目複習)
            </h3>
            <div className="space-y-6">
              {wrongAnswers.map((item) => (
                <div key={item.question.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <div className="flex justify-between mb-3">
                    <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-1 rounded uppercase flex items-center gap-1">
                      {item.question.type === 'listening' && <Volume2 size={12} />}
                      {item.question.type === 'image' && <ImageIcon size={12} />}
                      Level {item.question.difficultyLevel} - {item.question.type}
                    </span>
                  </div>
                  
                  <div className="flex items-start gap-4 mb-4">
                    {item.question.type === 'image' && (
                       <div className="text-4xl bg-white p-2 rounded-lg shadow-sm border border-slate-200">
                         {item.question.mediaContent}
                       </div>
                    )}
                    <div>
                      <p className="font-bold text-lg text-gray-800">{item.question.text}</p>
                      {item.question.type === 'listening' && (
                        <p className="text-sm text-gray-500 italic mt-1">Audio: "{item.question.mediaContent}"</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-red-100 p-3 rounded-xl border border-red-200">
                      <span className="text-red-800 text-xs font-bold uppercase block mb-1">Your Answer</span>
                      <p className="text-red-900 font-medium">{item.question.options[item.selectedOptionIndex]}</p>
                    </div>
                    <div className="bg-green-100 p-3 rounded-xl border border-green-200">
                      <span className="text-green-800 text-xs font-bold uppercase block mb-1">Correct Answer</span>
                      <p className="text-green-900 font-medium">{item.question.options[item.question.correctOptionIndex]}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Material */}
        <div className="bg-slate-800 text-white rounded-3xl shadow-lg p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <BookOpen className="text-yellow-400" />
            Recommended Materials (教材推薦)
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {result.recommendations.map((rec: BookRecommendation, idx: number) => (
              <div key={idx} className="bg-slate-700 p-5 rounded-xl border border-slate-600 hover:border-green-400 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-lg text-green-300">{rec.series}</h4>
                  <span className="bg-slate-900 px-2 py-1 rounded text-xs text-slate-300">{rec.level}</span>
                </div>
                <p className="text-sm text-slate-300">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center pt-8 pb-12">
          <button 
            onClick={onRestart}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-slate-700 hover:text-green-600 font-bold rounded-full shadow-sm hover:shadow-md transition-all border border-slate-200"
          >
            <RefreshCw size={18} />
            Start New Assessment (重新開始)
          </button>
        </div>

      </div>
    </div>
  );
};