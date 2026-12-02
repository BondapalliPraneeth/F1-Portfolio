import { Component, type ReactNode } from 'react';

/** Catches WebGL/scene crashes so the page can show a 2D fallback instead. */
export class GLBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn('[3D] showcase scene failed, using 2D fallback', err);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
