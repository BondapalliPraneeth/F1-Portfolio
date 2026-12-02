import { PageHeader } from '../components/ui/PageHeader';
import { Timeline } from '../components/experience/Timeline';
import { TelemetryPanel } from '../components/scenes/TelemetryPanel';
import { Reveal } from '../components/animations/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';

export default function Experience() {
  usePageMeta('Experience', 'Experience timeline: AI engineering internship and B.Tech in Computer Science & Engineering.');
  return (
    <>
      <PageHeader label="Experience timeline" code="SECTOR LOG" title="The path so" accent="far.">
        Each entry is a sector on the lap: what I worked on, where and with which tools.
      </PageHeader>
      <section className="container-x grid gap-14 py-16 lg:grid-cols-12 lg:py-24">
        <Reveal className="lg:col-span-7">
          <Timeline detailed />
        </Reveal>
        <Reveal delay={0.15} className="lg:col-span-5">
          <div className="panel clip-corner p-6 lg:sticky lg:top-28">
            <TelemetryPanel />
          </div>
        </Reveal>
      </section>
    </>
  );
}
