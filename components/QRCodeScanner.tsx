import React, { useEffect, useState, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeError, Html5QrcodeResult } from 'html5-qrcode';
import { GuestGroup } from '../types';
import { CheckCircleIcon, XCircleIcon } from './icons';

interface QRCodeScannerProps {
  guestGroups: GuestGroup[];
  updateGuestScans: (id: string) => void;
}

type ScanResult = {
  type: 'success' | 'error' | 'info';
  message: string;
}

const QRCodeScanner: React.FC<QRCodeScannerProps> = ({ guestGroups, updateGuestScans }) => {
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isStarting, setIsStarting] = useState(true);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isScanning = useRef(false);
  
  const scannerStopRef = useRef<(() => Promise<void>) | null>(null);

  const speak = (text: string) => {
    try {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-BR';
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      console.error("Speech synthesis failed", error);
    }
  };

  useEffect(() => {
    const qrCodeRegionId = "qr-reader";
    const html5QrCode = new Html5Qrcode(qrCodeRegionId);
    scannerRef.current = html5QrCode;

    const startScanner = async () => {
      if (isScanning.current || !scannerRef.current) return;
      
      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      };

      try {
        await scannerRef.current.start(
          { facingMode: "environment" },
          config,
          onScanSuccess,
          onScanFailure
        );
        isScanning.current = true;
        setIsStarting(false);
        scannerStopRef.current = () => scannerRef.current!.stop();
      } catch (err) {
        console.error("Failed to start scanner with environment camera. Trying user camera.", err);
        try {
            await scannerRef.current.start(
                { facingMode: "user" },
                config,
                onScanSuccess,
                onScanFailure
            );
            isScanning.current = true;
            setIsStarting(false);
            scannerStopRef.current = () => scannerRef.current!.stop();
        } catch (userCamErr) {
            console.error("Failed to start any camera", userCamErr);
            setScanResult({ type: 'error', message: "Não foi possível iniciar a câmera." });
            setIsStarting(false);
        }
      }
    };
    
    startScanner();

    return () => {
        if (scannerStopRef.current && isScanning.current) {
            scannerStopRef.current().then(() => {
                isScanning.current = false;
            }).catch(err => {
                console.error("Failed to stop scanner", err);
            });
        }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onScanSuccess = (decodedText: string, result: Html5QrcodeResult) => {
    if (scanResult) return; // Prevent multiple scans from one QR code

    try {
      const data = JSON.parse(decodedText);
      if (data.id && data.name && data.limit !== undefined) {
        const group = guestGroups.find(g => g.id === data.id);

        if (group) {
          if (group.scans < group.limit) {
            updateGuestScans(group.id);
            const confirmationMessage = `Acesso Liberado: ${group.name} (${group.scans + 1}/${group.limit})`;
            setScanResult({ type: 'success', message: confirmationMessage });
            speak('Acesso Liberado');
          } else {
            const errorMessage = `Limite de entradas excedido para: ${group.name}`;
            setScanResult({ type: 'error', message: errorMessage });
            speak('Limite excedido');
          }
        } else {
            const errorMessage = "QR Code não reconhecido.";
            setScanResult({ type: 'error', message: errorMessage });
            speak(errorMessage);
        }
      } else {
        throw new Error("Invalid QR Code data structure");
      }
    } catch (error) {
        const errorMessage = "QR Code inválido ou não pertence a este evento.";
        setScanResult({ type: 'error', message: errorMessage });
        speak('QR Code inválido');
    }

    setTimeout(() => setScanResult(null), 3000);
  };

  const onScanFailure = (error: Html5QrcodeError) => {
    // This is called frequently, so we don't show an error message.
  };

  const getModalInfo = () => {
    if (!scanResult) return null;

    switch (scanResult.type) {
      case 'success':
        return {
          bgColor: 'bg-green-500/95',
          icon: <CheckCircleIcon className="w-24 h-24 text-white" />,
        };
      case 'error':
        return {
          bgColor: 'bg-red-500/95',
          icon: <XCircleIcon className="w-24 h-24 text-white" />,
        };
      default:
        return null;
    }
  };
  
  const modalInfo = getModalInfo();

  return (
    <div className="relative w-full max-w-2xl mx-auto bg-gray-900 p-4 rounded-xl shadow-lg border border-amber-500/20">
      <div id="qr-reader" className="w-full rounded-lg overflow-hidden bg-gray-800"></div>

      {modalInfo && (
        <div className={`absolute inset-0 ${modalInfo.bgColor} flex flex-col items-center justify-center text-center p-4 rounded-xl animate-fade-in`}>
          {modalInfo.icon}
          <p className="mt-4 text-2xl font-bold text-white drop-shadow-md">{scanResult?.message}</p>
        </div>
      )}

      {!scanResult && (
        <p className="text-center text-amber-100/80 mt-4 font-semibold">
            {isStarting ? "Iniciando câmera..." : "Aponte a câmera para um QR Code"}
        </p>
      )}
    </div>
  );
};

export default QRCodeScanner;