import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Model3D } from '../data/models3d';
import { CloseIcon } from './Icons';

const MODEL_VIEWER_SRC = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';

let loader: Promise<void> | null = null;
/** Carrega o <model-viewer> só quando o cliente pede o 3D (não pesa o cardápio). */
function loadModelViewer(): Promise<void> {
  if (customElements.get('model-viewer')) return Promise.resolve();
  loader ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.type = 'module';
    s.src = MODEL_VIEWER_SRC;
    s.onload = () => resolve();
    s.onerror = () => {
      loader = null;
      reject(new Error('model-viewer'));
    };
    document.head.appendChild(s);
  });
  return loader;
}

interface ModelViewerEl extends HTMLElement {
  canActivateAR?: boolean;
  activateAR?: () => void;
  getDimensions?: () => { x: number; y: number; z: number };
}

interface Props {
  model: Model3D;
  name: string;
  poster?: string;
  onClose: () => void;
}

/**
 * Prato em 3D (girar com o dedo) e botão que abre a câmera para colocá-lo, em
 * tamanho real, sobre a mesa/superfície que o cliente apontar.
 */
export function CubeIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z" />
      <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
    </svg>
  );
}

export function ArViewer({ model, name, poster, onClose }: Props) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [arOk, setArOk] = useState(false);
  const [size, setSize] = useState('');
  const [rotate, setRotate] = useState(true);
  const [secure] = useState(() => window.isSecureContext);
  const mvRef = useRef<ModelViewerEl>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    let alive = true;
    loadModelViewer().then(
      () => alive && setStatus('ready'),
      () => alive && setStatus('error'),
    );
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      e.preventDefault();
      onCloseRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  // Descobre se este aparelho suporta AR assim que o modelo carrega.
  useEffect(() => {
    const el = mvRef.current;
    if (status !== 'ready' || !el) return;
    const check = () => {
      setArOk(!!el.canActivateAR);
      const d = el.getDimensions?.();
      if (d && d.x > 0) {
        const cm = (m: number) => Math.round(m * 100);
        setSize(`${cm(d.x)} x ${cm(d.z)} cm de base · ${cm(d.y)} cm de altura`);
      }
    };
    el.addEventListener('load', check);
    el.addEventListener('ar-status', check);
    const t = window.setTimeout(check, 1500);
    return () => {
      el.removeEventListener('load', check);
      el.removeEventListener('ar-status', check);
      window.clearTimeout(t);
    };
  }, [status]);

  return createPortal(
    <div className="ar-viewer" role="dialog" aria-modal="true" aria-label={`${name} em 3D`}>
      <button ref={closeRef} type="button" className="icon-btn ar-viewer__close" onClick={onClose} aria-label="Fechar 3D">
        <CloseIcon />
      </button>

      <div className="ar-viewer__stage">
        {status === 'ready' && (
          <button type="button" className="ar-viewer__spin" onClick={() => setRotate((v) => !v)} aria-pressed={rotate}>
            {rotate ? '⏸ Parar de girar' : '⟳ Girar sozinho'}
          </button>
        )}
        {status === 'ready' && (
          <model-viewer
            ref={mvRef}
            src={model.glb}
            ios-src={model.usdz}
            alt={model.alt || `${name} em 3D`}
            poster={poster}
            ar
            ar-modes="webxr scene-viewer quick-look"
            ar-scale="fixed"
            ar-placement="floor"
            camera-controls
            touch-action="pan-y"
            auto-rotate={rotate ? '' : undefined}
            scale={model.scale ? `${model.scale} ${model.scale} ${model.scale}` : undefined}
            shadow-intensity="1"
            exposure="1"
            style={{ width: '100%', height: '100%', background: 'transparent' }}
          />
        )}
        {status === 'loading' && <p className="ar-viewer__msg">Carregando 3D…</p>}
        {status === 'error' && <p className="ar-viewer__msg">Não foi possível carregar o 3D. Verifique a conexão e tente de novo.</p>}
      </div>

      <div className="ar-viewer__foot">
        {model.simulated && <span className="ar-viewer__badge">Simulação · modelo ilustrativo</span>}
        <strong>{name}</strong>
        {size && <span className="ar-viewer__size">Tamanho real: {size}</span>}
        <button type="button" className="btn btn--primary" disabled={status !== 'ready' || !arOk} onClick={() => mvRef.current?.activateAR?.()}>
          Ver no meu ambiente (câmera)
        </button>
        <span className="ar-viewer__hint">
          {!secure
            ? 'A câmera só funciona em endereço seguro (https).'
            : status === 'ready' && !arOk
              ? 'Este aparelho não abre a câmera em AR. Abra pelo celular (Chrome no Android ou Safari no iPhone).'
              : 'Aponte para a mesa, mova o celular devagar e toque para posicionar. O prato aparece em tamanho real.'}
        </span>
      </div>
    </div>,
    document.body,
  );
}

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;
    }
  }
}
