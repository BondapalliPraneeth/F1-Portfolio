import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { useQuality } from '../../hooks/useQuality';
import { CarFallback } from './CarFallback';
import type { CarCanvasProps } from '../../three/CarCanvas';

const CarCanvas = lazy(() => import('../../three/CarCanvas'));

class GLBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn('[3D] scene failed, using 2D fallback', err);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props = Omit<CarCanvasProps, 'active' | 'onError'> & { className?: string; onFallback?: () => void };

/**
 * Loads the WebGL scene on demand, pauses rendering when off-screen and falls
 * back to a static illustration if WebGL is missing or the scene crashes.
 */
export function Scene3D({ className = '', onReady, onFallback, ...rest }: Props) {
  const { webgl } = useQuality();
  const [failed, setFailed] = useState(!webgl);
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '80px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (failed) {
      onFallback?.();
      onReady?.();
    }
  }, [failed, onFallback, onReady]);

  return (
    <div ref={ref} className={`absolute inset-0 ${className}`}>
      {failed ? (
        <CarFallback />
      ) : (
        <GLBoundary onError={() => setFailed(true)}>
          <Suspense fallback={null}>
            <CarCanvas {...rest} active={visible} onReady={onReady} onError={() => setFailed(true)} />
          </Suspense>
        </GLBoundary>
      )}
    </div>
  );
}
