import React, { useState, useEffect } from 'react';
import { AppState, Question, AnswerHistory, AssessmentResult } from './types';
import { WelcomeScreen } from './components/WelcomeScreen';
import { QuizInterface } from './components/QuizInterface';
import { LoadingState } from './components/LoadingState';
import { ResultsDashboard } from './components/ResultsDashboard';
import { generateQuestion, generateAssessmentReport } from './services/geminiService';

const TOTAL_QUESTIONS = 10; // How many questions in the test

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [studentName, setStudentName] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [history, setHistory] = useState<AnswerHistory[]>([]);
  const [finalResult, setFinalResult] = useState<AssessmentResult | null>(null);
  const [loadingMsg, setLoadingMsg] = useState<string>('');

  const handleStart = async (name: string) => {
    setStudentName(name);
    setHistory([]);
    setAppState(AppState.LOADING_QUESTION);
    setLoadingMsg(`Hello ${name}, I'm preparing your first question...`);
    await loadNextQuestion([], name);
  };

  const loadNextQuestion = async (currentHistory: AnswerHistory[], name: string) => {
    try {
      const question = await generateQuestion(currentHistory, name);
      setCurrentQuestion(question);
      setAppState(AppState.QUIZ);
    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
    }
  };

  const handleAnswer = async (selectedOptionIndex: number) => {
    if (!currentQuestion) return;

    const isCorrect = selectedOptionIndex === currentQuestion.correctOptionIndex;
    
    const newHistoryItem: AnswerHistory = {
      question: currentQuestion,
      selectedOptionIndex,
      isCorrect,
      timeTakenSeconds: 0 // Simplified for now
    };

    const updatedHistory = [...history, newHistoryItem];
    setHistory(updatedHistory);

    if (updatedHistory.length >= TOTAL_QUESTIONS) {
      finishAssessment(updatedHistory);
    } else {
      setAppState(AppState.LOADING_QUESTION);
      setLoadingMsg(isCorrect ? "Good job! Analyzing next challenge..." : "Okay, let's try this one...");
      await loadNextQuestion(updatedHistory, studentName);
    }
  };

  const finishAssessment = async (finalHistory: AnswerHistory[]) => {
    setAppState(AppState.ANALYZING);
    setLoadingMsg("Assessment complete. Analyzing your English proficiency...");
    
    try {
      const result = await generateAssessmentReport(finalHistory, studentName);
      setFinalResult(result);
      setAppState(AppState.RESULTS);
    } catch (error) {
      console.error("Report Generation Failed", error);
      setAppState(AppState.ERROR);
    }
  };

  const handleRestart = () => {
    setStudentName('');
    setHistory([]);
    setFinalResult(null);
    setAppState(AppState.WELCOME);
  };

  // Render Logic
  switch (appState) {
    case AppState.WELCOME:
      return <WelcomeScreen onStart={handleStart} />;
    
    case AppState.LOADING_QUESTION:
      return <LoadingState message={loadingMsg} />;
      
    case AppState.QUIZ:
      return currentQuestion ? (
        <QuizInterface 
          question={currentQuestion} 
          questionNumber={history.length + 1}
          totalQuestions={TOTAL_QUESTIONS}
          onAnswer={handleAnswer}
        />
      ) : <LoadingState />;

    case AppState.ANALYZING:
      return <LoadingState message={loadingMsg} />;

    case AppState.RESULTS:
      return finalResult ? (
        <ResultsDashboard 
          result={finalResult} 
          studentName={studentName} 
          history={history}
          onRestart={handleRestart}
        />
      ) : <div>Error loading results</div>;

    case AppState.ERROR:
      return (
        <div className="h-screen flex items-center justify-center flex-col">
           <h1 className="text-red-500 text-2xl mb-4">Something went wrong.</h1>
           <button onClick={handleRestart} className="bg-gray-800 text-white px-4 py-2 rounded">Restart</button>
        </div>
      );

    default:
      return null;
  }
};

export default App;