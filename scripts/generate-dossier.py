"""
Builds public/docs/Hardik_Bhaskar_Portfolio.pdf: a two-page, print-friendly
resume for hiring managers.

    python scripts/generate-dossier.py

Design: white page, one column (reads cleanly in applicant tracking systems),
Geist (the site's typeface, static weights cut from public/fonts into
scripts/dossier-fonts), one muted navy accent. Bullets follow the X-Y-Z form:
accomplished [X], as measured by [Y], by doing [Z].

Every number below comes from the Nuberry API repository (Hardik's own commits)
or from the project text already published on hardikbhaskar.me. Do not add
numbers that are not backed by one of those.
"""
import os

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate, Frame, KeepTogether, PageTemplate, Paragraph, Spacer,
    Table, TableStyle,
)
from reportlab.platypus.flowables import HRFlowable

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'scripts', 'dossier-fonts')
OUT = os.path.join(ROOT, 'public', 'docs', 'Hardik_Bhaskar_Portfolio.pdf')

for name, file in [
    ('Geist', 'Geist-Regular.ttf'),
    ('Geist-Medium', 'Geist-Medium.ttf'),
    ('Geist-SemiBold', 'Geist-SemiBold.ttf'),
    ('Geist-Bold', 'Geist-Bold.ttf'),
    ('GeistMono', 'GeistMono-Regular.ttf'),
]:
    pdfmetrics.registerFont(TTFont(name, os.path.join(FONTS, file)))
pdfmetrics.registerFontFamily('Geist', normal='Geist', bold='Geist-SemiBold',
                              italic='Geist', boldItalic='Geist-SemiBold')

# ── Tokens ────────────────────────────────────────────────────────────────
INK = HexColor('#14181F')     # headings, name
BODY = HexColor('#363C47')    # body copy
MUTED = HexColor('#6B7280')   # dates, meta lines
ACCENT = HexColor('#17345C')  # site's navy: links and section rules
RULE = HexColor('#D5DAE1')

PAGE_W, PAGE_H = A4
MX, MT, MB = 52, 48, 46
CONTENT_W = PAGE_W - 2 * MX

S = {
    'name': ParagraphStyle('name', fontName='Geist-Bold', fontSize=24, leading=27, textColor=INK),
    'title': ParagraphStyle('title', fontName='Geist-Medium', fontSize=11.5, leading=15, textColor=ACCENT),
    'contact': ParagraphStyle('contact', fontName='Geist', fontSize=8.8, leading=12.5, textColor=BODY),
    'h2': ParagraphStyle('h2', fontName='Geist-SemiBold', fontSize=10.5, leading=13, textColor=ACCENT,
                         spaceBefore=13, spaceAfter=3),
    'body': ParagraphStyle('body', fontName='Geist', fontSize=9.4, leading=13.6, textColor=BODY),
    'role': ParagraphStyle('role', fontName='Geist-SemiBold', fontSize=10.2, leading=13.4, textColor=INK),
    'meta': ParagraphStyle('meta', fontName='Geist', fontSize=8.8, leading=12, textColor=MUTED),
    'date': ParagraphStyle('date', fontName='Geist', fontSize=8.8, leading=13.4, textColor=MUTED, alignment=TA_RIGHT),
    'bullet': ParagraphStyle('bullet', fontName='Geist', fontSize=9.2, leading=13.2, textColor=BODY,
                             leftIndent=11, bulletIndent=1, spaceBefore=2.6, bulletFontSize=9.2,
                             bulletColor=MUTED),
    'skill': ParagraphStyle('skill', fontName='Geist', fontSize=9.2, leading=13.2, textColor=BODY),
    'skillk': ParagraphStyle('skillk', fontName='Geist-SemiBold', fontSize=9.2, leading=13.2, textColor=INK),
    'footer': ParagraphStyle('footer', fontName='Geist', fontSize=7.8, leading=10, textColor=MUTED),
}


def link(url, text=None):
    return f'<link href="{url}" color="#17345C">{text or url.replace("https://", "")}</link>'


def section(title):
    return [
        Paragraph(title, S['h2']),
        HRFlowable(width='100%', thickness=0.6, color=RULE, spaceBefore=0, spaceAfter=5),
    ]


def row(left, right, left_style='role'):
    """Title on the left, date on the right, one line."""
    t = Table([[Paragraph(left, S[left_style]), Paragraph(right, S['date'])]],
              colWidths=[CONTENT_W - 120, 120])
    t.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 0), ('RIGHTPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0), ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
    ]))
    return t


def bullets(items):
    return [Paragraph(i, S['bullet'], bulletText='•') for i in items]


def project(name, url, label, stack, points, year=''):
    head = f'{name}'
    if url:
        head += f'<font name="Geist" size="8.8" color="#6B7280">  ·  </font><font name="Geist" size="8.8">{link(url)}</font>'
    parts = [
        row(head, year),
        Paragraph(f'{label}  ·  {stack}', S['meta']),
        *bullets(points),
        Spacer(1, 7),
    ]
    return KeepTogether(parts)


# ── Content ───────────────────────────────────────────────────────────────
story = []

story += [
    Paragraph('Hardik Bhaskar', S['name']),
    Spacer(1, 2),
    Paragraph('Full Stack Engineer at Nuberry  ·  Systems and AI builder', S['title']),
    Spacer(1, 5),
    Paragraph(
        ' · '.join([
            link('https://hardikbhaskar.me'),
            link('mailto:hardik.bhaskar2010@gmail.com', 'hardik.bhaskar2010@gmail.com'),
            link('https://github.com/HardikBhaskar2010', 'github.com/HardikBhaskar2010'),
            link('https://www.linkedin.com/in/hardik-bhaskar-8a107a3bb/', 'linkedin.com/in/hardik-bhaskar-8a107a3bb'),
            'New Delhi, India',
        ]),
        S['contact'],
    ),
]

story += section('Summary')
story.append(Paragraph(
    'Full stack engineer working on the Java and Spring Boot backend for children’s mutual-fund investing at '
    'Nuberry. I picked up Java for this job and became a core contributor within five weeks. Outside work I build '
    'systems software and AI tools end to end: a governed browser runtime for AI agents, a Linux-based OS written '
    'from scratch, and multi-agent platforms on Google ADK. I write the design down before the code.',
    S['body']))

story += section('Experience')
story += [
    row(f'Full Stack Engineer, Nuberry <font name="Geist" color="#6B7280">(formerly taru.money)</font>',
        'Nov 2026 – Present'),
    Paragraph(f'Flutter Developer, Oct 2026  ·  {link("https://nuberry.in", "nuberry.in")}  ·  '
              'Java 25, Spring Boot, Spring Modulith, PostgreSQL, Flyway, Redis Streams, JUnit 5, Testcontainers',
              S['meta']),
    *bullets([
        'Built the account setup, autopay and SIP features of the investing backend, measured by 4 merged milestones '
        'across 9 merged pull requests, by implementing BSE client registration, eNACH autopay mandates, SIPs and '
        'step-ups in Java 25 and Spring Boot.',
        'Became a core contributor within 5 weeks of picking up Java, measured by 135 of 714 commits and 279 of 925 Java '
        'source files on main, by learning Java and Spring Boot from scratch for the API.',
        'Backed each milestone with tests, measured by 82 test classes and 528 test methods merged to main, by writing '
        'JUnit and Testcontainers tests alongside every feature.',
        'Gave every user consent one auditable store, measured by 8 consent types handled (including child data, FATCA '
        'and PEP), by designing and building the consent module.',
        'Designed before building, measured by 48 architecture decision records, by documenting each user journey ahead '
        'of its milestone.',
        'Closed a critical JVM vulnerability before launch, measured by build and startup checks that reject unpatched '
        'JDKs, by adding a Maven enforcer rule and a runtime guard.',
    ]),
]

story += section('Skills')
skills = [
    ('Backend', 'Java 25, Spring Boot, Spring Modulith, PostgreSQL, Flyway, Redis Streams, FastAPI, Node.js'),
    ('Frontend and mobile', 'React 19, TypeScript, Next.js, Tailwind CSS, Three.js, Framer Motion, Flutter'),
    ('Systems', 'Rust, Tauri v2, C17 / C++, x86_64 Assembly, Chromium Embedded Framework, Linux'),
    ('AI', 'Google ADK 2.0, Gemini, Claude API, LangChain, Ollama, BigQuery'),
    ('Testing and tooling', 'JUnit 5, Testcontainers, Maven, Git, Docker, Vercel'),
]
t = Table([[Paragraph(k, S['skillk']), Paragraph(v, S['skill'])] for k, v in skills],
          colWidths=[118, CONTENT_W - 118])
t.setStyle(TableStyle([
    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ('LEFTPADDING', (0, 0), (-1, -1), 0), ('RIGHTPADDING', (0, 0), (-1, -1), 0),
    ('TOPPADDING', (0, 0), (-1, -1), 1.2), ('BOTTOMPADDING', (0, 0), (-1, -1), 1.2),
]))
story.append(t)

story += section('Selected projects')
story += [
    project('Arbelune', 'https://arbelune.vercel.app', 'Open-source browser runtime for AI agents (formerly KAGE)',
            'Rust, Tauri v2, Chromium (CEF), React, TypeScript', [
                'Built a desktop browser where AI agents cannot act unchecked, measured by 34 architecture contract '
                'gates passing in CI and 7 end-to-end workflows passed on a live Windows desktop, by routing every agent '
                'action through a policy-gated Rust tool bus with a SHA-256 hash-chained audit log, plus instant human '
                'takeover and stop.',
            ], '2026'),
    project('MahinaOS', 'https://github.com/HardikBhaskar2010/MahinaOS', 'Linux-based operating system built from scratch',
            'C17, x86_64 Assembly, Limine, QEMU, Clang 18', [
                'Built a complete OS userland, measured by the whole toolchain and system utilities fitting in under '
                '18 MB with zero third-party dependencies, by writing my own PID 1 init with a dependency solver, a '
                'framebuffer boot splash, a display protocol and a C17 GUI toolkit.',
            ], '2024 – Present'),
    project('AEGIS', 'https://decisionforge-one.vercel.app', 'Multi-agent decision intelligence for city operations',
            'Google ADK 2.0, BigQuery, Gemini, FastAPI, React Flow', [
                'Replaced a city-operations briefing that takes 30 to 45 minutes to compile by hand, measured by a live, '
                'cited situation brief with a 0 to 100 risk index and 1, 3 and 6-hour forecasts, by orchestrating a '
                'five-agent pipeline on Google ADK 2.0 over BigQuery. Built for the Google Cloud Gen AI Academy APAC '
                '2026 hackathon.',
            ], '2026'),
    project('Veronica AI', 'https://github.com/HardikBhaskar2010/Veronica-AI', 'Local-first personal AI assistant',
            'Python, FastAPI, Ollama, Whisper, SQLite FTS5, FAISS', [
                'Built an assistant that remembers people and context across WhatsApp, email and the desktop, measured '
                'by sub-50 ms memory retrieval over 100,000+ entity relationships, by pairing local Ollama models and a '
                'SQLite FTS5 and FAISS store with cloud models for heavy reasoning.',
            ], '2025 – Present'),
    project('STEM Idea Adventure', 'https://stemidea.vercel.app', 'AI project generator for school students',
            'React, FastAPI, Google ADK 2.0, Gemini, Supabase', [
                'Generated safe, personalised STEM projects for students, measured by zero critical safety defects '
                'across 5,000+ generated configurations and under 800 ms to first token, by checking every plan '
                'against deterministic safety rules and streaming results over SSE.',
            ], '2024 – Present'),
    project('Vectoris', 'https://github.com/VectorisAI/Vectoris', 'Desktop workstation for electrical estimating teams',
            'Rust, Tauri v2, React 19, TypeScript', [
                'Shipped a native desktop app that stays light on estimators’ machines, measured by idle memory '
                'under 95 MB and Ed25519-signed release builds, by building on Tauri v2 and Rust instead of Electron '
                'and signing every installer with Minisign.',
            ], '2025 – Present'),
]

story += section('Also built')
story += bullets([
    '<b>SMRITI</b>, knowledge-debt intelligence (ET Hackathon, Phase 2): scores the risk of losing unwritten '
    'technician knowledge and flags flight-risk experts. FastAPI, Gemini, WebSockets.',
    '<b>Sunad OTT and Sunad Store</b>: bilingual streaming platform and artisan marketplace with a split Next.js and '
    'Express API, Firestore and Razorpay webhooks.',
    '<b>SWARMOS</b>: air and ground swarm robotics with a custom strategy engine, fielded at a national-level '
    'robotics competition.',
])

story += section('Hackathons and programs')
story += bullets([
    'Google Cloud Gen AI Academy APAC 2026, Cohort 2 Hackathon (Google Cloud and Hack2skill), with AEGIS.',
    'Viksit Bharat Young Leaders Dialogue 2026 (Ministry of Youth Affairs and Sports, Government of India).',
])


# ── Page chrome ───────────────────────────────────────────────────────────
def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(RULE)
    canvas.setLineWidth(0.5)
    canvas.line(MX, MB - 14, PAGE_W - MX, MB - 14)
    canvas.setFont('Geist', 7.8)
    canvas.setFillColor(MUTED)
    canvas.drawString(MX, MB - 26, 'Hardik Bhaskar  ·  hardikbhaskar.me')
    canvas.drawRightString(PAGE_W - MX, MB - 26, f'{doc.page} / 2')
    canvas.restoreState()


class Doc(BaseDocTemplate):
    def __init__(self, path):
        super().__init__(
            path, pagesize=A4, leftMargin=MX, rightMargin=MX, topMargin=MT, bottomMargin=MB,
            title='Hardik Bhaskar: Full Stack Engineer',
            author='Hardik Bhaskar',
            subject='Resume: experience at Nuberry, skills and selected projects',
            keywords='Hardik Bhaskar, Full Stack Engineer, Java, Spring Boot, Rust, React, AI',
            creator='Hardik Bhaskar Portfolio Engine (scripts/generate-dossier.py)',
        )
        frame = Frame(MX, MB, CONTENT_W, PAGE_H - MT - MB, id='f', leftPadding=0, rightPadding=0,
                      topPadding=0, bottomPadding=0)
        self.addPageTemplates([PageTemplate(id='p', frames=[frame], onPage=footer)])


if __name__ == '__main__':
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    doc = Doc(OUT)
    doc.build(story)
    print(f'wrote {OUT} ({doc.page} pages)')
