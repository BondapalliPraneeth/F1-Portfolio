import { GraduationCap, MapPin, Target } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionLabel } from '../components/ui/SectionLabel';
import { AngledButton } from '../components/ui/AngledButton';
import { Reveal } from '../components/animations/Reveal';
import { DriverIllustration } from '../components/scenes/DriverIllustration';
import { profile } from '../data/profile';
import { usePageMeta } from '../hooks/usePageMeta';

const principles = [
  { code: 'P-01', title: 'Data before opinion', body: 'Good engineering decisions start with measurement. I like building systems that turn raw signals into something a person can act on.' },
  { code: 'P-02', title: 'Latency matters', body: 'From real-time voice pipelines to dashboards, I care about how fast a system responds, not just whether it works.' },
  { code: 'P-03', title: 'Clear interfaces', body: 'Complex data is only useful when it is explained well. I aim for interfaces and APIs that are easy to reason about.' },
];

export default function About() {
  usePageMeta('About', `About ${profile.fullName}: a computer science graduate focused on AI, software and motorsport data analytics.`);
  return (
    <>
      <PageHeader label="About me" code="DRIVER PROFILE" title="A Computer Science Graduate with a Passion for" accent="Motorsport.">
        I&apos;m {profile.fullName}, a B.Tech graduate from {profile.education.institution}, driven by a deep interest in Formula 1, AI and
        cutting-edge technology.
      </PageHeader>

      <section className="container-x grid gap-12 py-16 lg:grid-cols-12 lg:py-24">
        <Reveal className="lg:col-span-7">
          <SectionLabel>Profile</SectionLabel>
          <div className="mt-6 space-y-5 text-base leading-relaxed text-paper/80 sm:text-lg">
            <p>
              I&apos;m an AI and software engineer based in {profile.location}. My work so far has centred on real-time voice AI, LLM integration, speech
              processing and backend systems.
            </p>
            <p>
              Formula 1 is where my interest in engineering and data meet. The sport is a constant loop of measurement, analysis and decision-making
              under time pressure, and that is the kind of software I want to build.
            </p>
            <p className="text-paper">
              <span className="text-race">Career objective · </span>
              {profile.objective}
            </p>
          </div>

          <dl className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { icon: MapPin, k: 'Based in', v: profile.location },
              { icon: GraduationCap, k: 'Education', v: `${profile.education.degree}, ${profile.education.institution}` },
              { icon: Target, k: 'Focus', v: profile.roles.join(' · ') },
            ].map(({ icon: Icon, k, v }) => (
              <div key={k} className="panel clip-corner p-5">
                <Icon className="h-5 w-5 text-race" aria-hidden />
                <dt className="label-mono mt-4">{k}</dt>
                <dd className="mt-1 text-sm text-paper">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            <AngledButton to="/projects" arrow>
              See my projects
            </AngledButton>
            {profile.resumeUrl && (
              <AngledButton href={profile.resumeUrl} variant="outline">
                Download CV
              </AngledButton>
            )}
            <AngledButton to="/contact" variant="outline">
              Get in touch
            </AngledButton>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="relative hidden min-h-[520px] lg:col-span-5 lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(8,123,255,0.22),transparent_60%)]" />
          <DriverIllustration className="relative mx-auto h-full max-h-[620px] w-auto" />
        </Reveal>
      </section>

      <section className="border-t border-line/60 bg-ink2">
        <div className="container-x py-16 lg:py-20">
          <SectionLabel>Engineering mindset</SectionLabel>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {principles.map((p, i) => (
              <Reveal key={p.code} delay={i * 0.08}>
                <article className="panel clip-corner h-full p-6">
                  <span className="font-mono text-xs text-race">{p.code}</span>
                  <h2 className="mt-3 font-heading text-xl font-semibold">{p.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{p.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-14">
            <SectionLabel>Career interests</SectionLabel>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {profile.interests.map((it, i) => (
                <li key={it} className="border-l-2 border-race bg-surface/40 px-4 py-3">
                  <span className="font-mono text-xs text-race">P{i + 1}</span>
                  <p className="mt-1 text-sm text-paper">{it}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
