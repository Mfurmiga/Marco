import React, { useState } from 'react';
import { QRCodeCanvas as QRCode } from 'qrcode.react';
import { GuestGroup } from '../types';
import { QrCodeIcon, TrashIcon } from './icons';

interface QRCodeGeneratorProps {
  guestGroups: GuestGroup[];
  addGuestGroup: (name: string, limit: number) => GuestGroup;
  deleteGuestGroup: (id: string, skipConfirm?: boolean) => boolean;
  clearAllData: () => void;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ guestGroups, addGuestGroup, deleteGuestGroup, clearAllData }) => {
  const [name, setName] = useState('');
  const [limit, setLimit] = useState(10);
  const [generatedData, setGeneratedData] = useState<string | null>(null);
  const [lastGuestName, setLastGuestName] = useState<string>('');
  const [lastGuestGroupId, setLastGuestGroupId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const newGroup = addGuestGroup(name.trim(), limit);
      setGeneratedData(JSON.stringify({ id: newGroup.id, name: newGroup.name, limit: newGroup.limit }));
      setLastGuestName(name.trim());
      setLastGuestGroupId(newGroup.id);
      setName('');
      setLimit(10);
    }
  };
  
  const handleDownload = () => {
    const canvas = document.getElementById('qr-code-canvas') as HTMLCanvasElement;
    if (canvas) {
      const pngUrl = canvas
        .toDataURL("image/png")
        .replace("image/png", "image/octet-stream");
      let downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `QRCode_${lastGuestName.replace(/\s+/g, '_')}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  const handleGeneratedGroupDelete = () => {
    if (lastGuestGroupId) {
        if (deleteGuestGroup(lastGuestGroupId, true)) {
            setGeneratedData(null);
            setLastGuestGroupId(null);
        }
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-gray-900 p-6 rounded-xl shadow-lg border border-amber-500/20">
        <h2 className="text-2xl font-bold text-amber-400 mb-4">Gerar Novo QR Code</h2>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome da Família ou Grupo"
            className="flex-grow bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
            required
          />
          <input
            type="number"
            value={limit}
            onChange={(e) => setLimit(Math.max(1, parseInt(e.target.value) || 1))}
            min="1"
            title="Limite de Entradas"
            className="w-28 bg-gray-800 text-white border border-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition"
            required
          />
          <button
            type="submit"
            className="bg-amber-500 text-black font-bold px-6 py-3 rounded-lg hover:bg-amber-600 transition-colors duration-300 shadow-md flex items-center justify-center"
          >
            <QrCodeIcon className="w-5 h-5 mr-2" />
            Gerar
          </button>
        </form>
      </div>

      {generatedData && (
        <div className="bg-gray-900 p-6 rounded-xl shadow-lg text-center border border-amber-500/20 animate-fade-in">
            <div className="flex justify-center items-center mb-4">
              <h3 className="text-xl font-semibold text-amber-400">QR Code para: {lastGuestName}</h3>
              <button
                onClick={handleGeneratedGroupDelete}
                className="ml-4 p-2 text-gray-500 hover:text-red-500 hover:bg-gray-700 rounded-full transition-colors"
                aria-label={`Remover o grupo ${lastGuestName}`}
              >
                  <TrashIcon className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white p-4 inline-block rounded-lg">
                <QRCode id="qr-code-canvas" value={generatedData} size={256} level="H" fgColor="#000000" bgColor="#FFFFFF" />
            </div>
             <button
                onClick={handleDownload}
                className="mt-4 bg-amber-600 text-black font-semibold px-6 py-2 rounded-lg hover:bg-amber-700 transition-colors duration-300 shadow-md"
              >
                Download PNG
            </button>
        </div>
      )}

      <div className="bg-gray-900 p-6 rounded-xl shadow-lg border border-amber-500/20">
        <h2 className="text-2xl font-bold text-amber-400 mb-4">Grupos Cadastrados</h2>
        {guestGroups.length === 0 ? (
          <p className="text-gray-400">Nenhum grupo foi gerado ainda.</p>
        ) : (
          <>
            <ul className="space-y-4">
              {guestGroups.map((group) => {
                const progress = (group.scans / group.limit) * 100;
                const isFull = group.scans >= group.limit;

                return (
                  <li key={group.id} className="bg-gray-800 p-4 rounded-lg shadow-sm flex items-center justify-between">
                    <div className="flex-grow">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-white">{group.name}</span>
                        <span className={`px-3 py-1 text-sm font-bold rounded-full ${isFull ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                          {group.scans} / {group.limit}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2.5 mt-2">
                        <div 
                          className={`h-2.5 rounded-full transition-all duration-500 ${isFull ? 'bg-red-600' : 'bg-amber-500'}`} 
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                    <button
                        onClick={() => deleteGuestGroup(group.id)}
                        className="ml-4 p-2 text-gray-500 hover:text-red-500 hover:bg-gray-700 rounded-full transition-colors"
                        aria-label={`Remover o grupo ${group.name}`}
                    >
                        <TrashIcon className="w-5 h-5" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              onClick={clearAllData}
              className="w-full mt-6 bg-red-800 text-white font-bold px-6 py-3 rounded-lg hover:bg-red-700 transition-colors duration-300 shadow-md flex items-center justify-center"
            >
              Limpar Todos os Dados
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default QRCodeGenerator;