import { profile } from '../../data/profile';
import { AngledButton } from '../ui/AngledButton';
import { SectionLabel } from '../ui/SectionLabel';
import { Reveal } from '../animations/Reveal';
import { Timeline } from '../experience/Timeline';
import { TelemetryPanel } from './TelemetryPanel';
import { DriverIllustration } from './DriverIllustration';

/** SCENE B + C: engineering mindset (about + timeline) and the telemetry cockpit. */
export function MindsetStrip() {
  return (
    <section id="scene-mindset" aria-labelledby="mindset-title" className="relative overflow-hidden border-y border-line/60 bg-ink2">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_35%_60%,rgba(8,123,255,0.16),transparent_45%)]" />
      <div className="pointer-events-none absolute inset-0 tech-grid opacity-40 [mask-image:linear-gradient(90deg,transparent,black_40%,black_60%,transparent)]" />
      <div className="container-x relative grid gap-12 py-14 lg:grid-cols-12 lg:gap-6 lg:py-12">
        {/* About */}
        <Reveal className="lg:col-span-4 xl:col-span-3">
          <SectionLabel>About me</SectionLabel>
          <h2 id="mindset-title" className="mt-4 font-heading text-[26px] font-semibold leading-[1.18] sm:text-3xl">
            A Computer Science Graduate with a Passion for <span className="text-race">Motorsport.</span>
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-paper/75">
            I&apos;m {profile.fullName}, a B.Tech graduate from {profile.education.institution}, driven by a deep interest in Formula 1, AI and
            cutting-edge technology.
          </p>
          <AngledButton to="/about" variant="outline" size="sm" arrow className="mt-6">
            Know more
          </AngledButton>
        </Reveal>

        {/* Driver illustration */}
        <div className="relative hidden lg:col-span-2 lg:block xl:col-span-3">
          <DriverIllustration className="absolute bottom-[-48px] left-1/2 h-[118%] w-auto max-w-none -translate-x-1/2" />
        </div>

        {/* Timeline */}
        <Reveal delay={0.1} className="lg:col-span-3 xl:col-span-3">
          <SectionLabel>Experience timeline</SectionLabel>
          <div className="mt-6">
            <Timeline />
          </div>
        </Reveal>

        {/* Telemetry */}
        <Reveal delay={0.2} className="lg:col-span-3">
          <div className="relative border border-line/60 bg-ink/60 p-5 [clip-path:polygon(0_0,calc(100%-22px)_0,100%_22px,100%_100%,22px_100%,0_calc(100%-22px))]">
            <TelemetryPanel />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
