import React, { useEffect, useRef, useState } from 'react';

interface ScaledCardProps {
  /** Natural (unscaled) size of the card in px. */
  width?: number;
  height?: number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Shrinks a fixed-size card to fit the available width (never enlarges it),
 * keeping everything inside the card aligned. The element carrying the
 * transform is marked `data-card-scale` so html2canvas `onclone` handlers can
 * reset it and export at full size.
 */
const ScaledCard: React.FC<ScaledCardProps> = ({ width = 400, height = 600, className = '', children }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(width);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = Math.min(1, available / width);

  return (
    <div ref={wrapRef} className={`w-full overflow-hidden ${className}`} style={{ height: height * scale }}>
      <div
        data-card-scale
        style={{
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          marginLeft: Math.max(0, (available - width * scale) / 2),
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default ScaledCard;
