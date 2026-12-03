import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from './Icons';

interface Props {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}

/**
 * Foto do produto em tela cheia. Um toque alterna entre "ajustada à tela" e
 * "tamanho real" (com rolagem/arraste). Esc fecha só o visualizador.
 */
export function PhotoViewer({ src, alt, caption, onClose }: Props) {
  const [full, setFull] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Captura antes do diálogo do produto, para fechar apenas a foto.
      e.stopImmediatePropagation();
      e.preventDefault();
      onCloseRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  return createPortal(
    <div className="photo-viewer" role="dialog" aria-modal="true" aria-label={`Foto ampliada: ${alt}`}>
      <button ref={closeRef} type="button" className="icon-btn photo-viewer__close" onClick={onClose} aria-label="Fechar foto">
        <CloseIcon />
      </button>
      <div
        className={`photo-viewer__stage${full ? ' is-full' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && !full) onClose();
        }}
      >
        <img
          src={src}
          alt={alt}
          onClick={() => setFull((v) => !v)}
          title={full ? 'Toque para ajustar à tela' : 'Toque para ver em tamanho real'}
        />
      </div>
      <p className="photo-viewer__cap">
        {caption && <strong>{caption}</strong>}
        <span>{full ? 'Toque na foto para ajustar à tela' : 'Toque na foto para ver em tamanho real'}</span>
      </p>
    </div>,
    document.body,
  );
}
