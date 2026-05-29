import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

const QRScanner = ({ onScan, onError }) => {
  const videoRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const codeReaderRef = useRef(null);

  useEffect(() => {
    const codeReader = new BrowserMultiFormatReader();
    codeReaderRef.current = codeReader;

    const startScanner = async () => {
      if (!videoRef.current) return;
      setScanning(true);

      try {
        await codeReader.decodeFromVideoDevice(undefined, videoRef.current, (result, err) => {
          if (result) {
            onScan(result.getText());
          }
          if (err && !(err.name === 'NotFoundException' || err.name === 'ChecksumException')) {
            onError(err.message || 'Unable to decode QR code');
          }
        });
      } catch (error) {
        onError(error.message || 'Camera access denied');
        setScanning(false);
      }
    };

    startScanner();

    return () => {
      setScanning(false);
      codeReader.reset();
    };
  }, [onScan, onError]);

  return (
    <div className="scanner-shell">
      <video ref={videoRef} className="scanner-video" muted playsInline />
      {!scanning && <p>Starting camera...</p>}
    </div>
  );
};

export default QRScanner;
