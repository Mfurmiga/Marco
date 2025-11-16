import React from 'react';
import { View } from '../types';
import { QrCodeIcon, CameraIcon } from './icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  const navItemClasses = (view: View) => 
    `flex items-center justify-center w-full py-3 px-4 text-sm font-medium rounded-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-amber-400 ${
      currentView === view 
      ? 'bg-amber-500 text-black shadow-lg font-bold' 
      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
    }`;

  return (
    <header className="bg-gray-900/80 backdrop-blur-sm p-4 shadow-lg sticky top-0 z-10 border-b border-amber-500/10">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center items-center text-center h-16 mb-4">
          <h1 className="font-bold text-amber-400 text-xl leading-tight">
            Prêmio Melhores & Maiores<br />
            do Ano 2025
          </h1>
        </div>
        <nav className="flex space-x-2 bg-gray-800 p-1 rounded-lg">
          <button
            onClick={() => setCurrentView('generator')}
            className={navItemClasses('generator')}
            aria-pressed={currentView === 'generator'}
          >
            <QrCodeIcon className="w-5 h-5 mr-2" />
            Gerador de QR
          </button>
          <button
            onClick={() => setCurrentView('scanner')}
            className={navItemClasses('scanner')}
            aria-pressed={currentView === 'scanner'}
          >
            <CameraIcon className="w-5 h-5 mr-2" />
            Escanear
          </button>
        </nav>
      </div>
    </header>
  );
};

// FIX: Add default export for the component.
export default Header;