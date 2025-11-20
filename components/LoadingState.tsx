import React from 'react';

interface Props {
  message?: string;
}

export const LoadingState: React.FC<Props> = ({ message = "Consulting the Coconut Teachers..." }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 border-4 border-green-100 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce">
          🥥
        </div>
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Please Wait</h2>
      <p className="text-gray-600 max-w-xs mx-auto">{message}</p>
    </div>
  );
};