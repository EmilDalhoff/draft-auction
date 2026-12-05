import { useEffect, useRef, useState } from 'react';
import { Button } from './Button';

export type CropSource = File | string; // fil fra upload, eller data-URL

interface Props {
  source: CropSource;
  aspect?: number;       // bredde / højde (1 = firkant, 16/9 = bredt)
  round?: boolean;       // rund maske (profilbilleder)
  outWidth?: number;     // bredde på det gemte billede i px
  title?: string;
  progress?: string;     // fx "Billede 2 af 7"
  cancelLabel?: string;
  extra?: React.ReactNode; // ekstra knapper ved siden af Gem/Annullér
  onDone: (dataUrl: string) => void;
  onCancel: () => void;
}

const toDataUrl = (s: CropSource) =>
  typeof s === 'string'
    ? Promise.resolve(s)
    : new Promise<string>(res => {
        const r = new FileReader();
        r.onload = () => res(r.result as string);
        r.readAsDataURL(s);
      });

const loadImg = (url: string) =>
  new Promise<HTMLImageElement>(res => {
    const i = new Image();
    i.onload = () => res(i);
    i.src = url;
  });

/** Billedets størrelse og placering i beskæringsvinduet (W × H). Billedet dækker altid hele vinduet. */
function layout(nat: { w: number; h: number }, W: number, H: number, zoom: number, off: { x: number; y: number }) {
  const base = Math.max(W / nat.w, H / nat.h);
  const dw = nat.w * base * zoom;
  const dh = nat.h * base * zoom;
  const maxX = (dw - W) / 2;
  const maxY = (dh - H) / 2;
  const cl = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  return { dw, dh, maxX, maxY, x: cl(off.x, maxX), y: cl(off.y, maxY) };
}

type Layout = ReturnType<typeof layout>;

function draw(img: HTMLImageElement, W: number, H: number, L: Layout, outW: number) {
  const k = outW / W;
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = Math.round(H * k);
  canvas.getContext('2d')!.drawImage(img, (W / 2 - L.dw / 2 + L.x) * k, (H / 2 - L.dh / 2 + L.y) * k, L.dw * k, L.dh * k);
  return canvas.toDataURL('image/jpeg', 0.85);
}

/** Start-udsnit: hele billedet dækket, flyttet mod toppen hvor ansigter typisk er. */
const startOffset = (nat: { w: number; h: number }, W: number, H: number) => ({
  x: 0,
  y: 0.6 * layout(nat, W, H, 1, { x: 0, y: 0 }).maxY,
});

/** Beskær automatisk uden dialog (samme udsnit som dialogen starter med). */
export async function autoCrop(source: CropSource, aspect = 1, outWidth = 320): Promise<string> {
  const img = await loadImg(await toDataUrl(source));
  const nat = { w: img.naturalWidth, h: img.naturalHeight };
  const W = 280, H = W / aspect;
  return draw(img, W, H, layout(nat, W, H, 1, startOffset(nat, W, H)), outWidth);
}

/** Træk billedet på plads og zoom. Gemmer det valgte udsnit. */
export function ImageCropper({
  source, aspect = 1, round = false, outWidth = 320, title = 'Justér billede',
  progress, cancelLabel = 'Annullér', extra, onDone, onCancel,
}: Props) {
  const [W] = useState(() => Math.min(round ? 280 : 400, window.innerWidth - 72));
  const H = W / aspect;
  const [src, setSrc] = useState('');
  const [nat, setNat] = useState<{ w: number; h: number }>();
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const imgRef = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => { toDataUrl(source).then(setSrc); }, [source]);

  const L = nat ? layout(nat, W, H, zoom, off) : undefined;

  function onLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const n = { w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight };
    setNat(n);
    setOff(startOffset(n, W, H));
  }

  function onMove(e: React.PointerEvent) {
    if (!drag.current || !L) return;
    setOff({ x: L.x + e.clientX - drag.current.x, y: L.y + e.clientY - drag.current.y });
    drag.current = { x: e.clientX, y: e.clientY };
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-auto bg-black/85 p-4">
      <div className="border border-line bg-panel p-5 text-center">
        <h3 className="font-display text-xl uppercase">{title}</h3>
        <p className="mb-4 mt-1 text-xs uppercase tracking-[.1em] text-mut">
          {progress ? `${progress} · ` : ''}Træk for at flytte · skyderen zoomer
        </p>

        <div
          className={`relative mx-auto cursor-grab touch-none overflow-hidden bg-[#221e1e] ring-4 ring-white active:cursor-grabbing ${round ? 'rounded-full' : ''}`}
          style={{ width: W, height: H }}
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={onMove}
          onPointerUp={() => (drag.current = null)}
        >
          {src && (
            <img
              ref={imgRef} src={src} onLoad={onLoad} draggable={false} alt=""
              className="pointer-events-none absolute max-w-none select-none"
              style={{
                width: L?.dw, height: L?.dh,
                left: L ? W / 2 - L.dw / 2 + L.x : 0,
                top: L ? H / 2 - L.dh / 2 + L.y : 0,
                opacity: L ? 1 : 0,
              }}
            />
          )}
        </div>

        <input
          type="range" min={1} max={4} step={0.01} value={zoom} aria-label="Zoom"
          onChange={e => setZoom(Number(e.target.value))}
          className="my-5 w-full"
        />

        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="red" disabled={!L}
            onClick={() => L && imgRef.current && onDone(draw(imgRef.current, W, H, L, outWidth))}
          >
            Gem
          </Button>
          <Button onClick={onCancel}>{cancelLabel}</Button>
          {extra}
        </div>
      </div>
    </div>
  );
}