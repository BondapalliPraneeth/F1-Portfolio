import { useState, type FormEvent } from 'react';
import { Mail, MapPin, Send } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { GithubIcon, LinkedinIcon } from '../components/ui/Icons';
import { Reveal } from '../components/animations/Reveal';
import { profile } from '../data/profile';
import { usePageMeta } from '../hooks/usePageMeta';

const field = 'w-full border border-line bg-ink px-4 py-3 text-sm text-paper placeholder:text-muted/60 focus:border-race focus:outline-none';

/** Contact page. The form opens the visitor's email client; no data is sent to a server. */
export default function Contact() {
  usePageMeta('Contact', `Get in touch with ${profile.fullName}.`);
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const subject = encodeURIComponent(String(d.get('subject') || 'Hello from your portfolio'));
    const body = encodeURIComponent(`${d.get('message')}\n\n${d.get('name')}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const channels = [
    { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { icon: LinkedinIcon, label: 'LinkedIn', value: 'bondapalli-praneeth', href: profile.links.linkedin },
    { icon: GithubIcon, label: 'GitHub', value: 'bondapallipraneeth', href: profile.links.github },
    { icon: MapPin, label: 'Location', value: profile.location },
  ];

  return (
    <>
      <PageHeader label="Contact" code="RADIO CHECK" title="Let's" accent="talk.">
        Open to roles and conversations in software, AI and motorsport data engineering.
      </PageHeader>
      <section className="container-x grid gap-12 py-14 lg:grid-cols-12 lg:py-20">
        <Reveal className="space-y-3 lg:col-span-5">
          {channels.map(({ icon: Icon, label, value, href }) => {
            const inner = (
              <>
                <Icon className="h-5 w-5 shrink-0 text-race" aria-hidden />
                <span>
                  <span className="label-mono block">{label}</span>
                  <span className="text-sm text-paper">{value}</span>
                </span>
              </>
            );
            return href ? (
              <a
                key={label}
                href={href}
                {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="flex items-center gap-4 border border-line/70 bg-ink2 p-4 transition-colors hover:border-race/60"
              >
                {inner}
              </a>
            ) : (
              <div key={label} className="flex items-center gap-4 border border-line/70 bg-ink2 p-4">
                {inner}
              </div>
            );
          })}
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-7">
          <form onSubmit={onSubmit} className="panel clip-corner space-y-4 p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label-mono mb-2 block">Name</span>
                <input name="name" required autoComplete="name" className={field} placeholder="Your name" />
              </label>
              <label className="block">
                <span className="label-mono mb-2 block">Subject</span>
                <input name="subject" className={field} placeholder="What is it about?" />
              </label>
            </div>
            <label className="block">
              <span className="label-mono mb-2 block">Message</span>
              <textarea name="message" required rows={6} className={field} placeholder="Your message" />
            </label>
            <button type="submit" className="clip-angle inline-flex items-center gap-3 bg-race px-6 py-3 font-heading text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-raceDeep">
              Send message <Send className="h-4 w-4" aria-hidden />
            </button>
            <p className="font-mono text-[11px] text-muted" aria-live="polite">
              {sent ? 'Your email app should now be open with the message ready to send.' : 'This opens your email app. Nothing is stored on this site.'}
            </p>
          </form>
        </Reveal>
      </section>
    </>
  );
}
