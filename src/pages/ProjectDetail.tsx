import { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Copy,
  Check,
  Terminal,
  GitBranch,
  Layers,
  Sparkles,
  Calendar,
  Cpu
} from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Tag } from '@/components/ui/Tag';
import { ContactSection } from '@/components/sections/ContactSection';
import { projects } from '@/data/projects';
import { pageEnter, stagger, fadeUp, scaleIn } from '@/lib/motion';
import { track } from '@/lib/analytics';
import { playHoverTick, playClick, playSynthPulse } from '@/lib/audio';
import { Seo, buildProjectJsonLd, buildBreadcrumbJsonLd } from '@/lib/seo';
import { HighlightPoint } from '@/components/ui/HighlightPoint';
import { useHighlightStore } from '@/store/highlightStore';

// ── Markdown → Rich JSX Renderer ──────────────────────────────────────────
function MarkdownBody({ md, accentColor }: { md: string; accentColor: string }) {
  const lines = md.split('\n');
  const elements: React.ReactNode[] = [];
  let bulletItems: string[] = [];
  let numberedItems: string[] = [];
  let codeBlockLines: string[] = [];
  let inCodeBlock = false;
  let key = 0;

  const flushLists = () => {
    if (bulletItems.length) {
      elements.push(
        <ul key={key++} className="space-y-3 font-ui text-base leading-relaxed mb-8">
          {bulletItems.map((li, i) => (
            <li key={i} className="flex items-start gap-3 group">
              <span
                className="inline-block w-1.5 h-1.5 rounded-full mt-2.5 flex-shrink-0 transition-transform group-hover:scale-125"
                style={{ backgroundColor: accentColor }}
              />
              <div className="flex-1 text-slate-300 leading-relaxed">
                {renderInline(li)}
              </div>
            </li>
          ))}
        </ul>
      );
      bulletItems = [];
    }

    if (numberedItems.length) {
      elements.push(
        <ol key={key++} className="space-y-3.5 font-ui text-base leading-relaxed mb-8">
          {numberedItems.map((item, i) => (
            <li key={i} className="flex items-start gap-3.5 group">
              <span
                className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md mt-0.5 flex-shrink-0 border"
                style={{
                  color: accentColor,
                  borderColor: `${accentColor}35`,
                  backgroundColor: `${accentColor}12`
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="flex-1 text-slate-300 leading-relaxed">
                {renderInline(item)}
              </div>
            </li>
          ))}
        </ol>
      );
      numberedItems = [];
    }
  };

  const renderInline = (text: string): React.ReactNode => {
    // Check if line has a key term before colon like "Curriculum Calibration Agent: description"
    const colonMatch = text.match(/^([A-Za-z0-9\s()_\-./]+):\s*(.*)$/);
    if (colonMatch && !colonMatch[1].includes('http')) {
      const [, label, rest] = colonMatch;
      return (
        <>
          <strong className="text-white font-semibold tracking-tight mr-1.5">{label}:</strong>
          <span className="text-slate-300">{renderInlineTokens(rest)}</span>
        </>
      );
    }
    return renderInlineTokens(text);
  };

  const renderInlineTokens = (text: string): React.ReactNode => {
    // Regex matches inline code `code`, bold **bold**, or italic *italic*
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="font-mono text-xs px-2 py-0.5 rounded border border-white/10 bg-white/[0.06] text-cyan font-medium mx-1"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="text-white font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i} className="text-slate-200 italic">{part.slice(1, -1)}</em>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  for (const raw of lines) {
    const line = raw.trimEnd();

    // Code block fences
    if (line.trim().startsWith('```')) {
      flushLists();
      if (inCodeBlock) {
        elements.push(
          <div key={key++} className="my-6 rounded-xl border border-white/10 bg-black/60 p-4 font-mono text-xs text-slate-300 overflow-x-auto shadow-inner">
            <pre className="leading-relaxed"><code>{codeBlockLines.join('\n')}</code></pre>
          </div>
        );
        codeBlockLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(raw);
      continue;
    }

    // Blank line: flush any active lists
    if (!line.trim()) {
      flushLists();
      continue;
    }

    // Top-level document title (# Title) - skipped since page hero already displays it prominently
    if (line.match(/^#\s+/)) {
      flushLists();
      continue;
    }

    // Horizontal divider (--- or ***)
    if (line.match(/^---+$/) || line.match(/^\*\*\*+$/)) {
      flushLists();
      elements.push(<hr key={key++} className="my-8 border-border/70" />);
      continue;
    }

    // Section header (## Heading)
    const h2 = line.match(/^##\s+(.*)/);
    if (h2) {
      flushLists();
      elements.push(
        <div key={key++} className="mt-12 mb-6 pt-6 border-t border-border/70">
          <div className="flex items-center gap-3 mb-2">
            <span
              className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)]"
              style={{ backgroundColor: accentColor }}
            />
            <h2 className="font-display italic text-white text-2xl md:text-3xl">
              {h2[1]}
            </h2>
          </div>
        </div>
      );
      continue;
    }

    // Subsection header (### Heading)
    const h3 = line.match(/^###\s+(.*)/);
    if (h3) {
      flushLists();
      elements.push(
        <h3
          key={key++}
          className="font-heading font-semibold text-white text-lg md:text-xl mt-8 mb-3 flex items-center gap-2"
        >
          <span className="text-xs font-mono text-cyan tracking-wider font-bold">§</span>
          {h3[1]}
        </h3>
      );
      continue;
    }

    // Numbered list items (e.g. "1. Item")
    const num = line.match(/^\d+\.\s+(.*)/);
    if (num) {
      if (bulletItems.length) flushLists();
      numberedItems.push(num[1]);
      continue;
    }

    // Bullet list items (e.g. "- Item" or "* Item")
    const bullet = line.match(/^[-*]\s+(.*)/);
    if (bullet) {
      if (numberedItems.length) flushLists();
      bulletItems.push(bullet[1]);
      continue;
    }

    // Blockquote
    const quote = line.match(/^>\s+(.*)/);
    if (quote) {
      flushLists();
      elements.push(
        <blockquote
          key={key++}
          className="border-l-2 pl-4 py-2 my-6 font-ui italic text-slate-300 bg-white/[0.03] rounded-r-lg"
          style={{ borderColor: accentColor }}
        >
          {renderInline(quote[1])}
        </blockquote>
      );
      continue;
    }

    // Normal Paragraph
    flushLists();
    elements.push(
      <p key={key++} className="font-ui text-slate-300 text-base md:text-[17px] leading-[1.85] mb-6">
        {renderInline(line)}
      </p>
    );
  }

  if (inCodeBlock && codeBlockLines.length) {
    elements.push(
      <div key={key++} className="my-6 rounded-xl border border-white/10 bg-black/60 p-4 font-mono text-xs text-slate-300 overflow-x-auto shadow-inner">
        <pre className="leading-relaxed"><code>{codeBlockLines.join('\n')}</code></pre>
      </div>
    );
  }

  flushLists();
  return <div className="space-y-1">{elements}</div>;
}

// ── Image with Resilient Fallback ───────────────────────────────────────────
function ProjectImage({
  src,
  fallbackSrc,
  alt,
  className,
  style,
  ...rest
}: React.ImgHTMLAttributes<HTMLImageElement> & { style?: React.CSSProperties; fallbackSrc?: string }) {
  const FALLBACK = '/images/project-placeholder.webp';
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc || FALLBACK);

  useEffect(() => {
    setImgSrc(src || fallbackSrc || FALLBACK);
  }, [src, fallbackSrc]);

  return (
    <img
      width={rest.width || 1200}
      height={rest.height || 675}
      loading={rest.loading || 'lazy'}
      decoding="async"
      {...rest}
      src={imgSrc}
      alt={alt}
      title={rest.title || alt}
      className={className}
      style={style}
      onError={() => {
        if (fallbackSrc && imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        } else {
          setImgSrc(FALLBACK);
        }
      }}
    />
  );
}

// ── Main Project Detail Page ────────────────────────────────────────────────
export default function ProjectDetail() {
  const { slug } = useParams();
  const currentIndex = projects.findIndex(p => p.slug === slug);
  const project = projects[currentIndex];
  const heroRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (project) {
      track.projectView(project.title, project.slug);
      useHighlightStore.getState().setOverride(project.color, `${project.title.toUpperCase()} // ACTIVE`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    return () => {
      useHighlightStore.getState().setOverride(null);
    };
  }, [project, slug]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY     = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const heroOpacity    = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const heroTextY      = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Seo
          title="Project Not Found | Hardik Bhaskar"
          description="This project doesn't exist. Browse all projects by Hardik Bhaskar."
          path="/projects"
          noindex
        />
        <div className="text-center p-8">
          <p className="font-display italic text-6xl text-heading mb-4">404</p>
          <p className="font-ui text-body mb-6">Project not found.</p>
          <Link to="/projects" className="inline-flex items-center gap-1.5 font-ui text-sm text-cyan link-underline">
            <ArrowLeft size={14} aria-hidden="true" />
            Back to all projects
          </Link>
        </div>
      </div>
    );
  }

  // Determine prev and next project
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  // Derive repo URL
  const slugToRepoMap: Record<string, string> = {
    'veronica-ai': 'Veronica-AI',
    'aegis-decision-intelligence-platform': 'AEGIS-Decision-Intelligence-Platform',
    'mahinaos': 'MahinaOS',
    'stem-idea-generator': 'STEM-IDEA-GENERATOR',
    'vectoris': 'Vectoris',
  };
  const isVectorisOrg = project.slug === 'vectoris';
  const repoName = slugToRepoMap[project.slug] || project.slug;
  const githubUrl =
    project.repoUrl ||
    (isVectorisOrg
      ? 'https://github.com/VectorisAI/Vectoris'
      : (project.link?.includes('github.com')
          ? project.link
          : `https://github.com/HardikBhaskar2010/${repoName}`));
  const cloneCommand = `git clone ${githubUrl}.git`;

  const copyCloneCommand = () => {
    navigator.clipboard.writeText(cloneCommand);
    setCopied(true);
    playClick();
    setTimeout(() => setCopied(false), 2000);
  };

  const hasLiveLink = project.link && !project.link.includes('github.com');
  const related = projects
    .filter(p => p.slug !== slug)
    .slice(0, 2);

  // Trim description to ~155 chars for meta description
  const metaDescription = project.description.length > 155
    ? `${project.description.slice(0, 152)}…`
    : project.description;

  return (
    <motion.div
      variants={pageEnter}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="page-wrapper min-h-screen"
    >
      <Seo
        title={`${project.title} | Hardik Bhaskar`}
        description={metaDescription}
        path={`/projects/${project.slug}`}
        ogImage={project.fallbackImage || project.image}
        jsonLd={[
          buildProjectJsonLd(project),
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
            { name: project.title, path: `/projects/${project.slug}` },
          ]),
        ]}
      />
      <main>
        {/* ── Top Floating Header / Breadcrumbs ── */}
        <HighlightPoint id="detail-header" color={project.color} label={`${project.title.toUpperCase()} // ACTIVE`}>
          <section className="pt-28 pb-6 border-b border-border/50 bg-bg/60 backdrop-blur-md sticky top-0 z-30">
            <div className="max-w-[1200px] mx-auto px-6 md:px-12 flex items-center justify-between gap-4">
              <Link
                to="/projects"
                onMouseEnter={playHoverTick}
                className="inline-flex items-center gap-2 font-ui text-sm text-muted hover:text-heading transition-colors group"
              >
                <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
                <span>All Projects</span>
                <span className="text-border">/</span>
                <span className="text-heading font-medium truncate max-w-[200px] md:max-w-none">
                  {project.title}
                </span>
              </Link>

              <div className="flex items-center gap-3">
                {hasLiveLink && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={playHoverTick}
                    onClick={() => track.projectLinkClick(project.title, project.link!)}
                    className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-ui font-medium border border-cyan/40 bg-cyan/10 text-cyan hover:bg-cyan/20 hover:border-cyan transition-all active:scale-[0.98]"
                  >
                    <span className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
                    Live Preview
                    <ExternalLink size={12} />
                  </a>
                )}
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={playHoverTick}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-ui font-medium border border-border bg-surface text-heading hover:border-accent transition-all active:scale-[0.98]"
                >
                  <GitBranch size={13} className="text-muted" />
                  <span>GitHub</span>
                  <ArrowUpRight size={12} className="text-muted" />
                </a>
              </div>
            </div>
          </section>
        </HighlightPoint>

        {/* ── Project Hero ── */}
        <HighlightPoint id="detail-hero" color={project.color} label={`${project.title.toUpperCase()} // OVERVIEW`}>
          <section ref={heroRef} className="relative pt-12 pb-20 overflow-hidden border-b border-border">
          {/* Ambient colored backdrop glow */}
          <div
            className="absolute top-0 right-1/4 w-[600px] h-[400px] rounded-full blur-[140px] opacity-15 pointer-events-none -z-10"
            style={{ backgroundColor: project.color }}
          />

          <div className="max-w-[1200px] mx-auto px-6 md:px-12">
            <motion.div
              style={{ y: heroTextY, opacity: heroOpacity }}
              variants={stagger}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-5 max-w-3xl"
            >
              <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3">
                <Tag>{project.category}</Tag>
                <div className="flex items-center gap-1.5 text-xs font-mono text-muted border border-border/80 px-2.5 py-0.5 rounded-full bg-surface">
                  <Calendar size={12} />
                  <span>{project.year}</span>
                </div>
                {hasLiveLink && (
                  <span className="flex items-center gap-1.5 text-xs font-ui font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Deployed
                  </span>
                )}
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="font-display italic text-heading"
                style={{ fontSize: 'clamp(36px, 6vw, 76px)', lineHeight: '0.96' }}
              >
                {project.title}
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="font-ui text-slate-300 text-lg md:text-xl leading-relaxed"
              >
                {project.description}
              </motion.p>

              {/* ── Hero Action Buttons ── */}
              <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3 pt-2">
                {hasLiveLink && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    onMouseEnter={playHoverTick}
                    onClick={() => track.projectLinkClick(project.title, project.link!)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-ui text-sm font-semibold bg-cyan text-bg hover:bg-cyan/90 transition-all active:scale-[0.97] shadow-sm"
                  >
                    <span>Explore Live System</span>
                    <ExternalLink size={14} />
                  </a>
                )}

                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={playHoverTick}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-ui text-sm font-medium border border-border bg-white/[0.04] text-heading hover:border-accent hover:bg-white/[0.08] transition-all active:scale-[0.97]"
                >
                  <GitBranch size={15} className="text-muted" />
                  <span>{isVectorisOrg ? 'Organization Repository' : 'GitHub Repository'}</span>
                  <ArrowUpRight size={14} className="text-muted" />
                </a>

                <button
                  onClick={copyCloneCommand}
                  onMouseEnter={playHoverTick}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-mono text-xs border border-border/80 bg-black/40 text-muted hover:text-heading hover:border-border transition-colors active:scale-[0.97]"
                  title="Copy git clone command"
                >
                  {copied ? (
                    <>
                      <Check size={13} className="text-emerald-400" />
                      <span className="text-emerald-400">Clone Copied</span>
                    </>
                  ) : (
                    <>
                      <Terminal size={13} className="text-cyan" />
                      <span>git clone</span>
                      <Copy size={12} />
                    </>
                  )}
                </button>
              </motion.div>
            </motion.div>

            {/* ── Hero Media Showcase ── */}
            <motion.div
              variants={scaleIn}
              initial="hidden"
              animate="visible"
              className="mt-12 rounded-2xl overflow-hidden border border-border bg-surface relative shadow-2xl"
            >
              <div className="aspect-[16/9] md:aspect-[21/9] overflow-hidden parallax-container relative">
                <motion.div
                  style={{ y: heroImageY, scale: heroImageScale }}
                  className="w-full h-full"
                >
                  <ProjectImage
                    src={project.image}
                    fallbackSrc={project.fallbackImage}
                    alt={`${project.title}: ${project.subtitle || project.tag || project.category} Architecture Overview by Hardik Bhaskar`}
                    title={`${project.title}: Engineered by Hardik Bhaskar`}
                    width={1200}
                    height={675}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </motion.div>

                {/* Subtle gradient overlay to soften edges */}
                <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent opacity-60" />
              </div>
            </motion.div>
          </div>
        </section>
        </HighlightPoint>

        {/* ── Main Content Area: Sidebar Meta + Markdown Documentation ── */}
        <HighlightPoint id="detail-spec" color={project.color} label="ENGINEERING // SPEC">
          <section className="py-20 md:py-28">
            <div className="max-w-[1200px] mx-auto px-6 md:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">

                {/* ── Left Sidebar (4 cols) ── */}
                <div className="lg:col-span-4 flex flex-col gap-8 lg:sticky lg:top-24 self-start">
                  {/* Meta Card */}
                  <div className="p-6 rounded-2xl border border-border bg-surface/70 backdrop-blur-sm flex flex-col gap-6">
                    <div>
                      <span className="font-ui text-[11px] uppercase tracking-widest text-muted flex items-center gap-1.5 mb-2">
                        <Layers size={13} />
                        Primary Domain
                      </span>
                      <p className="font-heading font-semibold text-heading text-lg">
                        {project.category}
                      </p>
                    </div>

                    <div className="border-t border-border/60 pt-5">
                      <span className="font-ui text-[11px] uppercase tracking-widest text-muted flex items-center gap-1.5 mb-2">
                        <Cpu size={13} />
                        Technology Stack
                      </span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {project.tools.map(t => (
                          <span
                            key={t}
                            className="font-mono text-xs text-slate-200 bg-white/[0.05] border border-white/10 px-2.5 py-1 rounded-md hover:border-cyan/40 transition-colors"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="border-t border-border/60 pt-5 flex flex-col gap-3">
                      {hasLiveLink && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          onMouseEnter={playHoverTick}
                          onClick={() => track.projectLinkClick(project.title, project.link!)}
                          className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-cyan text-bg font-ui font-medium text-sm hover:opacity-90 transition-opacity active:scale-[0.98]"
                        >
                          <span>Explore Live System</span>
                          <ExternalLink size={15} />
                        </a>
                      )}

                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        onMouseEnter={playHoverTick}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-border bg-white/[0.03] text-heading font-ui font-medium text-sm hover:border-accent hover:bg-white/[0.06] transition-all active:scale-[0.98]"
                      >
                        <span className="flex items-center gap-2">
                          <GitBranch size={15} />
                          GitHub Repository
                        </span>
                        <ArrowUpRight size={15} />
                      </a>
                    </div>
                  </div>

                  {/* Terminal Clone Affordance */}
                  <div className="p-5 rounded-2xl border border-border bg-bg/80 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-300 flex items-center gap-1.5">
                        <Terminal size={12} className="text-cyan" />
                        Clone Repository
                      </span>
                      <button
                        onClick={copyCloneCommand}
                        onMouseEnter={playHoverTick}
                        className="text-xs text-muted hover:text-heading flex items-center gap-1 font-mono transition-colors active:scale-95"
                        title="Copy clone command"
                      >
                        {copied ? (
                          <>
                            <Check size={12} className="text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="bg-black/60 p-3 rounded-xl border border-white/10 font-mono text-[11px] text-slate-200 select-all overflow-x-auto">
                      <code>{cloneCommand}</code>
                    </div>
                  </div>
                </div>

                {/* ── Right Content: Professional Markdown Documentation (8 cols) ── */}
                <div className="lg:col-span-8">
                  <article className="prose prose-invert max-w-none">
                    <MarkdownBody md={project.longDescription} accentColor={project.color} />
                  </article>
                </div>

              </div>
            </div>
          </section>
        </HighlightPoint>

        {/* ── Project Navigation (Previous / Next) ── */}
        <HighlightPoint id="detail-nav" color={project.color} label="SYSTEMS // NAVIGATE">
          <section className="py-16 border-t border-border bg-surface/30">
            <div className="max-w-[1200px] mx-auto px-6 md:px-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Previous */}
                <Link
                  to={`/projects/${prevProject.slug}`}
                  onMouseEnter={playSynthPulse}
                  className="group p-6 rounded-2xl border border-border bg-surface hover:border-accent transition-all flex items-center gap-5 active:scale-[0.99]"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-border/80">
                    <ProjectImage
                      src={prevProject.image}
                      fallbackSrc={prevProject.fallbackImage}
                      alt={`${prevProject.title}: ${prevProject.category} by Hardik Bhaskar`}
                      title={`${prevProject.title} by Hardik Bhaskar`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex flex-col gap-1 overflow-hidden">
                    <span className="font-mono text-xs text-muted flex items-center gap-1">
                      <ArrowLeft size={12} className="group-hover:-translate-x-1 transition-transform" />
                      Previous Project
                    </span>
                    <p className="font-display italic text-lg text-heading truncate group-hover:text-cyan transition-colors">
                      {prevProject.title}
                    </p>
                    <span className="text-xs text-muted/70 truncate">{prevProject.category}</span>
                  </div>
                </Link>

                {/* Next */}
                <Link
                  to={`/projects/${nextProject.slug}`}
                  onMouseEnter={playSynthPulse}
                  className="group p-6 rounded-2xl border border-border bg-surface hover:border-accent transition-all flex items-center justify-between gap-5 text-right active:scale-[0.99]"
                >
                  <div className="flex flex-col gap-1 overflow-hidden ml-auto">
                    <span className="font-mono text-xs text-muted flex items-center justify-end gap-1">
                      Next Project
                      <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                    <p className="font-display italic text-lg text-heading truncate group-hover:text-cyan transition-colors">
                      {nextProject.title}
                    </p>
                    <span className="text-xs text-muted/70 truncate">{nextProject.category}</span>
                  </div>
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-border/80">
                    <ProjectImage
                      src={nextProject.image}
                      fallbackSrc={nextProject.fallbackImage}
                      alt={`${nextProject.title}: ${nextProject.category} by Hardik Bhaskar`}
                      title={`${nextProject.title} by Hardik Bhaskar`}
                      width={64}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </Link>
              </div>
            </div>
          </section>
        </HighlightPoint>

        {/* ── More Projects Grid ── */}
        {related.length > 0 && (
          <section className="py-24 border-t border-border">
            <div className="max-w-[1200px] mx-auto px-6 md:px-12">
              <div className="flex items-center justify-between mb-10">
                <h2 className="font-display italic text-heading text-3xl">Explore More Work.</h2>
                <Link
                  to="/projects"
                  className="font-ui text-sm text-cyan hover:text-heading transition-colors flex items-center gap-1.5"
                >
                  <span>View All Projects</span>
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {related.map(p => (
                  <Link
                    key={p.id}
                    to={`/projects/${p.slug}`}
                    onMouseEnter={playSynthPulse}
                  >
                    <motion.div
                      whileHover={{ y: -5 }}
                      className="rounded-2xl overflow-hidden border border-border bg-surface group transition-all"
                    >
                      <div className="aspect-video overflow-hidden relative">
                        <ProjectImage
                          src={p.image}
                          fallbackSrc={p.fallbackImage}
                          alt={`${p.title}: ${p.subtitle || p.category} by Hardik Bhaskar`}
                          title={`${p.title} by Hardik Bhaskar`}
                          width={560}
                          height={315}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500"
                          style={{ background: `radial-gradient(ellipse at center, ${p.color}, transparent 70%)` }}
                        />
                      </div>
                      <div className="p-6">
                        <Tag>{p.category}</Tag>
                        <h3 className="font-display italic text-2xl text-heading mt-3 group-hover:text-cyan transition-colors">
                          {p.title}
                        </h3>
                        <p className="font-ui text-sm text-muted mt-2 leading-relaxed line-clamp-2">
                          {p.description}
                        </p>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <HighlightPoint id="detail-contact" color="#10B981" label="UPLINK // CONNECT">
          <ContactSection />
        </HighlightPoint>
      </main>
      <Footer />
    </motion.div>
  );
}
