import React, { useState } from 'react';
import { Zap } from 'lucide-react';

interface Props {
  onStart: (name: string) => void;
}

export const WelcomeScreen: React.FC<Props> = ({ onStart }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onStart(name);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-green-100">
        <div className="bg-green-600 p-8 text-center">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-3xl">🥥</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Coconut English</h1>
          <p className="text-green-100">Discover your true English level</p>
        </div>
        
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                What is your name?
              </label>
              <input
                type="text"
                id="name"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                placeholder="Enter student name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            
            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5" />
              Start Assessment
            </button>
          </form>
          
          <div className="mt-6 text-center text-sm text-gray-500">
            Levels 0 (Kindergarten) to 10 (Adult)
          </div>
        </div>
      </div>
    </div>
  );
};