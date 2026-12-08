import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ArrowRight, Mail, ExternalLink, Calendar, Sparkle, TriangleAlert } from 'lucide-react';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { Button } from '@/components/ui/Button';
import { stagger, fadeUp, scaleIn } from '@/lib/motion';
import { track } from '@/lib/analytics';
import { playClick } from '@/lib/audio';
import { initScrollTriggerContext } from '@/motion/scroll';
import { DURATION, EASING_CSS } from '@/motion/tokens';
import { HighlightPoint } from '@/components/ui/HighlightPoint';

export function ContactSection() {
  const { ref, inView } = useInView({ threshold: 0.05, triggerOnce: true });
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formStarted, setFormStarted] = useState(false);

  const handleFieldChange = (field: string, value: string) => {
    if (!formStarted) { track.contactFormStart(); setFormStarted(true); }
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/contact', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error ?? 'Something went wrong');
      }

      setSent(true);
      track.contactFormSubmit(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send. Please try again.';
      setError(msg);
      track.contactFormSubmit(false);
    } finally {
      setLoading(false);
    }
  };

  const [highlightForm, setHighlightForm] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let teardown: (() => void) | undefined;

    initScrollTriggerContext(({ gsap }) => {
      const contact = document.querySelector<HTMLElement>('#contact');
      if (!contact) return;

      const bordersX = contact.querySelectorAll<HTMLElement>('.uplink-border-x-top, .uplink-border-x-bottom');
      const bordersY = contact.querySelectorAll<HTMLElement>('.uplink-border-y-right, .uplink-border-y-left');

      if (bordersX.length > 0) {
        gsap.fromTo(
          bordersX,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: DURATION[700] / 1000,
            ease: EASING_CSS.out,
            scrollTrigger: {
              trigger: contact,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      }

      if (bordersY.length > 0) {
        gsap.fromTo(
          bordersY,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: DURATION[700] / 1000,
            ease: EASING_CSS.out,
            scrollTrigger: {
              trigger: contact,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }).then((cleanup) => {
      if (isMounted) {
        teardown = cleanup;
      } else {
        cleanup();
      }
    });

    return () => {
      isMounted = false;
      teardown?.();
    };
  }, []);

  const handleBegin = (e: React.MouseEvent) => {
    e.preventDefault();
    playClick();
    track.ctaClick("Let's begin", 'contact-section');
    setHighlightForm(true);
    setTimeout(() => setHighlightForm(false), 1500);
    const input = document.getElementById('contact-name') as HTMLInputElement | null;
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus({ preventScroll: true });
    }
  };

  const socials = [
    { label: 'GitHub',      href: 'https://github.com/HardikBhaskar2010/' },
    { label: 'LinkedIn',    href: 'https://www.linkedin.com/in/hardik-bhaskar-8a107a3bb/' },
    { label: 'Twitter / X', href: 'https://x.com/kitsune_luna05' },
    { label: 'Instagram',   href: 'https://www.instagram.com/lunakitsune.dev/' },
    { label: 'Reddit',      href: 'https://www.reddit.com/user/According_Still9291/' },
  ];

  return (
    <section id="contact" className="py-16 md:py-24 lg:py-32 border-t border-border">
      <div className="max-w-[1200px] mx-auto px-6 md:px-12">
        <motion.div
          ref={ref}
          variants={stagger}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start"
        >
          {/* Left */}
          <div className="flex flex-col gap-8">
            <motion.div variants={fadeUp}>
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-cyan/90 block mb-2">
                Chapter 4: Invitation
              </span>
              <div className="flex items-center gap-3">
                <SectionLabel>Get in touch</SectionLabel>
                <HighlightPoint id="contact-terminal-anchor" color="#10B981" label="UPLINK // TRANSMIT">
                  <div
                    id="contact-terminal-anchor"
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-cyan/10 border border-cyan/30 text-cyan text-xs font-mono"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" />
                    <span>Uplink terminal open</span>
                  </div>
                </HighlightPoint>
              </div>
            </motion.div>

            <motion.h2
              variants={fadeUp}
              className="font-display italic text-heading"
              style={{ fontSize: 'clamp(40px, 6vw, 88px)', lineHeight: '0.9' }}
            >
              Let's<br />connect.
            </motion.h2>

            <motion.p variants={fadeUp} className="font-ui text-body text-base leading-relaxed max-w-[360px]">
              Have a project in mind? Want to collaborate? Or just want to say hi?
              I'd love to hear from you. Let's build something remarkable together.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col xs:flex-row items-start gap-3">
              <Button
                variant="primary"
                size="lg"
                icon={<ArrowRight size={14} />}
                onClick={handleBegin}
              >
                Let's begin
              </Button>
              <a
                href="https://calendly.com/lunakitsune/30min"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track.ctaClick('Book a call', 'contact-section')}
              >
                <Button variant="ghost" size="lg" icon={<Calendar size={14} />}>
                  Book a 30-min call
                </Button>
              </a>
            </motion.div>

            {/* Avatar + socials */}
            <motion.div variants={fadeUp} className="flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-border flex-shrink-0">
                  <img
                    src="/images/avatar.webp"
                    alt="Hardik Bhaskar: Systems Architect &amp; AI Systems Builder"
                    title="Hardik Bhaskar"
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-heading font-semibold text-heading text-sm">Hardik Bhaskar</p>
                  <p className="font-ui text-xs text-cyan">Systems Architect · AI Systems Builder</p>
                  <p className="font-ui text-[10px] text-muted mt-0.5">Based in India · Works globally</p>
                </div>
              </div>

              {/* Social links */}
              <div className="flex items-center gap-4 flex-wrap">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-ui text-sm text-muted hover:text-heading transition-colors duration-200 link-underline"
                  >
                    {s.label}
                    <ExternalLink size={10} />
                  </a>
                ))}
              </div>

              {/* Contact details */}
              <div className="flex flex-col gap-2">
                <a
                  href="mailto:hardik.bhaskar2010@gmail.com"
                  className="flex items-center gap-2 font-ui text-sm text-muted hover:text-heading transition-colors duration-200"
                >
                  <Mail size={13} />
                  hardik.bhaskar2010@gmail.com
                </a>
              </div>
            </motion.div>
          </div>

          {/* Right: Form */}
          <motion.div variants={scaleIn} id="contact-form">
            <div className={`relative overflow-hidden bg-surface border rounded-2xl p-8 md:p-10 transition-all duration-300 ${
              highlightForm
                ? 'border-[var(--accent)] ring-2 ring-[var(--accent)] shadow-[0_0_35px_rgba(157,183,213,0.25)]'
                : 'border-border'
            }`}>
              {/* Uplink perimeter reveal hairlines */}
              <div
                className="uplink-border-x-top absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-cyan/80 via-cyan/40 to-transparent origin-left pointer-events-none"
                style={{ transform: 'scaleX(1)' }}
              />
              <div
                className="uplink-border-y-right absolute top-0 right-0 bottom-0 w-[1px] bg-gradient-to-b from-cyan/60 via-cyan/30 to-transparent origin-top pointer-events-none"
                style={{ transform: 'scaleY(1)' }}
              />
              <div
                className="uplink-border-x-bottom absolute bottom-0 right-0 left-0 h-[1px] bg-gradient-to-l from-cyan/80 via-cyan/40 to-transparent origin-right pointer-events-none"
                style={{ transform: 'scaleX(1)' }}
              />
              <div
                className="uplink-border-y-left absolute bottom-0 left-0 top-0 w-[1px] bg-gradient-to-t from-cyan/60 via-cyan/30 to-transparent origin-bottom pointer-events-none"
                style={{ transform: 'scaleY(1)' }}
              />
              {sent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-16 gap-5 text-center"
                >
                  <motion.span
                    className="text-cyan"
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  >
                    <Sparkle size={44} strokeWidth={1.5} aria-hidden="true" />
                  </motion.span>
                  <h3 className="font-display italic text-3xl text-heading">Message sent!</h3>
                  <p className="font-ui text-sm text-body max-w-[280px]">
                    Thanks, <span className="text-heading">{form.name.split(' ')[0]}</span>!
                    I'll reply to <span className="text-cyan">{form.email}</span> within 24 hours.
                  </p>
                  <button
                    onClick={() => { setSent(false); setForm({ name: '', email: '', message: '', website: '' }); }}
                    className="font-ui text-xs text-muted hover:text-heading transition-colors underline underline-offset-4 mt-2"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  {/* Bot Honeypot Field (Hidden from humans, traps automated scrapers) */}
                  <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      type="text"
                      name="website"
                      value={form.website}
                      onChange={e => handleFieldChange('website', e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div>
                    <label className="font-ui text-[10px] uppercase tracking-widest text-tagText block mb-2" htmlFor="contact-name">
                      Full name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={e => handleFieldChange('name', e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-bg border border-border focus:border-[var(--focus-ring)] focus:ring-1 focus:ring-[var(--focus-ring)]/40 focus:outline-none rounded-xl px-4 py-3.5 font-ui text-sm text-heading placeholder:text-muted transition-all duration-200"
                    />
                  </div>

                  <div>
                    <label className="font-ui text-[10px] uppercase tracking-widest text-tagText block mb-2" htmlFor="contact-email">
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={254}
                      value={form.email}
                      onChange={e => handleFieldChange('email', e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-bg border border-border focus:border-[var(--focus-ring)] focus:ring-1 focus:ring-[var(--focus-ring)]/40 focus:outline-none rounded-xl px-4 py-3.5 font-ui text-sm text-heading placeholder:text-muted transition-all duration-200"
                    />
                  </div>

                  <div>
                    <label className="font-ui text-[10px] uppercase tracking-widest text-tagText block mb-2" htmlFor="contact-message">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      maxLength={5000}
                      value={form.message}
                      onChange={e => handleFieldChange('message', e.target.value)}
                      placeholder="Tell me about your project..."
                      className="w-full bg-bg border border-border focus:border-[var(--focus-ring)] focus:ring-1 focus:ring-[var(--focus-ring)]/40 focus:outline-none rounded-xl px-4 py-3.5 font-ui text-sm text-heading placeholder:text-muted resize-none transition-all duration-200"
                    />
                  </div>

                  {/* Error message */}
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-center gap-2 font-ui text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5 text-center"
                    >
                      <TriangleAlert size={14} className="flex-shrink-0" aria-hidden="true" />
                      {error}
                    </motion.p>
                  )}

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
                    className="w-full bg-accent text-bg font-ui font-medium text-sm py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-white/90 active:scale-[0.97] transition-all disabled:opacity-60"
                  >
                    {loading ? (
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-bg/30 border-t-bg rounded-full block"
                      />
                    ) : (
                      <>Send message <ArrowRight size={14} /></>
                    )}
                  </motion.button>

                  <p className="font-ui text-[10px] text-center text-muted">
                    Usually responds within 24 hours · No spam, ever.
                    <br />
                    <span className="text-tagText">Prefer a call?{' '}</span>
                    <a
                      href="https://calendly.com/lunakitsune/30min"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan hover:underline underline-offset-4"
                    >
                      Book 30 min here
                      <ArrowRight size={13} aria-hidden="true" />
                    </a>
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
