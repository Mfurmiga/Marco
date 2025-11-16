import React, { useState } from 'react';
import useLocalStorage from './hooks/useLocalStorage';
import { GuestGroup, View } from './types';
import Header from './components/Header';
import QRCodeGenerator from './components/QRCodeGenerator';
import QRCodeScanner from './components/QRCodeScanner';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('generator');
  const [guestGroups, setGuestGroups] = useLocalStorage<GuestGroup[]>('guestGroups', []);

  const addGuestGroup = (name: string, limit: number): GuestGroup => {
    const newGroup: GuestGroup = {
      id: crypto.randomUUID(),
      name,
      limit,
      scans: 0,
    };
    setGuestGroups(prevGroups => [...prevGroups, newGroup]);
    return newGroup;
  };

  const deleteGuestGroup = (id: string, skipConfirm = false): boolean => {
    if (skipConfirm || window.confirm("Tem certeza que deseja remover este grupo?")) {
      setGuestGroups(prevGroups => prevGroups.filter(group => group.id !== id));
      return true;
    }
    return false;
  };

  const clearAllData = () => {
    if (window.confirm("ATENÇÃO: Isso removerá TODOS os grupos e dados de escaneamento. Deseja continuar?")) {
      setGuestGroups([]);
    }
  };

  const updateGuestScans = (id: string) => {
    setGuestGroups(prevGroups =>
      prevGroups.map(group =>
        group.id === id ? { ...group, scans: group.scans + 1 } : group
      )
    );
  };
  
  return (
    <div className="bg-black text-white min-h-screen font-sans">
      <Header currentView={currentView} setCurrentView={setCurrentView} />
      <main className="p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          {currentView === 'generator' && (
            <QRCodeGenerator 
              guestGroups={guestGroups} 
              addGuestGroup={addGuestGroup}
              deleteGuestGroup={deleteGuestGroup}
              clearAllData={clearAllData}
            />
          )}
          {currentView === 'scanner' && (
            <QRCodeScanner guestGroups={guestGroups} updateGuestScans={updateGuestScans} />
          )}
        </div>
      </main>
        <footer className="text-center p-4 text-gray-400 text-sm">
            <p>&copy; {new Date().getFullYear()} Event QR Manager. Todos os direitos reservados.</p>
        </footer>
    </div>
  );
};

export default App;