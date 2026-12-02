import { AngledButton } from '../components/ui/AngledButton';
import { usePageMeta } from '../hooks/usePageMeta';

export default function NotFound() {
  usePageMeta('Page not found');
  return (
    <section className="container-x flex min-h-[80vh] flex-col items-start justify-center pt-24">
      <p className="font-mono text-sm text-race">ERROR 404 · OFF TRACK</p>
      <h1 className="mt-4 font-heading text-5xl font-bold sm:text-7xl">
        Wrong <span className="text-race">turn.</span>
      </h1>
      <p className="mt-4 max-w-md text-muted">This page doesn&apos;t exist. Head back to the pit lane.</p>
      <AngledButton to="/" arrow className="mt-8">
        Back to home
      </AngledButton>
    </section>
  );
}
