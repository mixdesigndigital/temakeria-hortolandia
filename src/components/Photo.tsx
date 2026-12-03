import { useState } from 'react';
import { photoSrcSet, photoUrl, type Photo as PhotoData } from '../data/media';

interface Props {
  photo: PhotoData;
  sizes: string;
  widths?: number[];
  className?: string;
  priority?: boolean;
}

/** Foto responsiva com carregamento suave; se falhar, some sem deixar ícone quebrado. */
export function Photo({ photo, sizes, widths = [480, 800, 1200, 1600], className = '', priority = false }: Props) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  if (state === 'error') return <div className={`photo photo--error ${className}`} aria-hidden="true" />;
  return (
    <img
      className={`photo ${className}`}
      data-state={state}
      src={photoUrl(photo.src, widths[widths.length - 1]!)}
      srcSet={photoSrcSet(photo.src, widths)}
      sizes={sizes}
      alt={photo.alt}
      width={1600}
      height={1067}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      onLoad={() => setState('loaded')}
      onError={() => setState('error')}
    />
  );
}
