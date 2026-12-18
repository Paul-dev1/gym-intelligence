import { useEffect, useRef, useState } from 'react';
import { barcodeIsValid } from './openfoodfacts';

type Detector = { detect(input: HTMLVideoElement): Promise<{rawValue: string}[]> };
type DetectorClass = { new(options: { formats: string[] }): Detector; getSupportedFormats(): Promise<string[]> };
function detectorClass() { return (globalThis as typeof globalThis & {BarcodeDetector?: DetectorClass}).BarcodeDetector; }
export function cameraSupported() { return Boolean(detectorClass() && navigator.mediaDevices?.getUserMedia); }

export default function BarcodeCamera({onRead, onClose}: { onRead: (code: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const result = useRef(onRead);
  result.current = onRead;
  const [error, setError] = useState('');
  useEffect(() => {
    let dispose = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;
    const stop = () => { dispose = true; clearTimeout(timer); stream?.getTracks().forEach(x => x.stop()); };
    void (async () => {
      try {
        const BarcodeDetector = detectorClass();
        if (!BarcodeDetector || !navigator.mediaDevices?.getUserMedia) throw new Error('Dein Browser unterstützt hier keinen Barcode-Scan.');
        const formats = (await BarcodeDetector.getSupportedFormats()).filter(x => ['ean_13','ean_8','upc_a','upc_e','code_128','itf'].includes(x));
        if (dispose) return;
        if (!formats.length) throw new Error('Dein Browser unterstützt keine dieser Barcode-Arten.');
        const scanner = new BarcodeDetector({formats});
        stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
        if (dispose || !video.current) { stop(); return; }
        video.current.srcObject = stream;
        await video.current.play();
        const frame = async () => {
          if (dispose || !video.current) return;
          try {
            const found = (await scanner.detect(video.current)).find(x => barcodeIsValid(x.rawValue));
            if (dispose) return;
            if (found) { stop(); result.current(found.rawValue); return; }
          } catch { if (!dispose) setError('Barcode konnte nicht erkannt werden. Die Nummer kannst du von Hand eingeben.'); stop(); return; }
          timer = setTimeout(frame, 240);
        };
        void frame();
      } catch (reason) {
        if (!dispose) setError(reason instanceof DOMException ? 'Kein Kamerazugriff. Du kannst den Barcode eintippen.' : reason instanceof Error ? reason.message : 'Die Kamera ist nicht verfügbar.');
        stop();
      }
    })();
    return stop;
  }, []);
  return <section className="panel2 space-y-3" aria-label="Barcode-Scanner">
    <video ref={video} className="w-full max-h-56 rounded-lg" autoPlay muted playsInline hidden={!!error}/>
    {error ? <p role="status">{error}</p> : <p className="subtle">Halte den Barcode vor die Kamera. Das Kamerabild bleibt auf dem Gerät.</p>}
    <button className="btn-muted" type="button" onClick={onClose}>Scanner schließen</button>
  </section>;
}
