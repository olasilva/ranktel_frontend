import { useState } from 'react';
export default function Photo({ img, alt = '', className = '', imageClassName = '', light = false, fit = 'cover', priority = false, children }) {
  const [ok, setOk] = useState(true);
  const src = img && (/^https?:\/\//i.test(img) || /^data:image\//i.test(img) || img.startsWith('/')) ? img : img ? `/images/${img}` : '';
  return (
    <div className={`photo-motion relative overflow-hidden bg-gradient-to-br ${light ? 'from-stone-200 to-stone-300' : 'from-neutral-800 to-neutral-950'} ${className}`}>
      {ok && src && (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          onError={() => setOk(false)}
          className={`absolute inset-0 h-full w-full object-${fit} ${priority ? '' : 'opacity-0'} ${imageClassName}`}
          onLoad={(e) => { e.currentTarget.classList.remove('opacity-0'); }}
        />
      )}
      {children}
    </div>
  );
}
