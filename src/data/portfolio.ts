export type StationId = 'lore' | 'guild' | 'quests' | 'training';

export type ProjectId =
  | 'drift-guard'
  | 'volume-indicator'
  | 'data-extractor'
  | 'car-rental';

export type ViewMode = 'hub' | 'skill-tree';

export type ModalId = 'contact' | 'search' | 'certificates';

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  recipient: string;
  earnedOn: string;
  credentialId: string;
  certificationNumber: string;
  status: string;
  verifyUrl: string;
  imageUrl: string;
  pdfUrl: string;
  topics: string[];
}

export interface SkillNode {
  id: string;
  name: string;
  shortLabel?: string;
  category: string;
  categoryCode: 'STR' | 'INT' | 'DEF' | 'WIS' | 'DEX' | 'VIT';
  mastery: number;
  branch: 'cloud-iac' | 'devops-auto' | 'ai-backend' | 'core-data';
  parentId: string | 'core';
  x: number;
  y: number;
  icon: string;
  summary: string;
  linkedStations: StationId[];
}

export interface ArchitectureNode {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  accent: 'cyan' | 'indigo' | 'violet' | 'emerald' | 'amber';
  detail: string;
}

export interface ProjectQuest {
  id: ProjectId;
  shortLabel: string;
  name: string;
  rank: 'S' | 'A' | 'B' | 'PENDING';
  subtitle: string;
  description: string;
  github?: string;
  isPlaceholder?: boolean;
  objectives: string[];
  techStack: { name: string; role: string; proficiency: number }[];
  kpis: { label: string; value: string; sub: string; percent: number }[];
  architecture: ArchitectureNode[];
  codePreview?: {
    filename: string;
    language: string;
    lines: string[];
  };
}

export interface StationMeta {
  id: StationId;
  code: string;
  label: string;
  shortLabel: string;
  statusText: string;
  subtitle: string;
  accent: 'cyan' | 'indigo' | 'violet' | 'emerald' | 'amber';
}

export const personalInfo = {
  name: 'Aditya Adhav',
  alias: 'Cloud / Software Engineer',
  title: 'Cloud / Software Engineer',
  level: 99,
  class: 'DevOps & AI Systems',
  tagline:
    'Building reliable, maintainable software through automation and clean engineering.',
  location: 'Pune, Maharashtra, India',
  email: 'aditya04032005@gmail.com',
  phone: '+91-7057403080',
  linkedin: 'https://www.linkedin.com/in/aditya-adhav-566a15265/',
  github: 'https://github.com/Aditya-adhav',
  bio: 'Software Engineer with a strong foundation in Python, object-oriented programming, REST API development, debugging, and software development practices. Built practical applications using FastAPI, PostgreSQL, Docker, and AI technologies, alongside hands-on exposure to Microsoft Azure, Terraform, and Azure DevOps. Passionate about building scalable cloud solutions, automating infrastructure, and merging traditional DevOps practices with Artificial Intelligence.',
};

export const experience = [
  {
    guild: 'LTM',
    role: 'Cloud & Infrastructure Engineer',
    location: 'Pune',
    period: 'June 2025 – Present',
    current: true,
    contributions: [
      'Worked with Microsoft Azure resources and cloud environment configuration',
      'Practiced Terraform-based Infrastructure as Code (IaC) and basic infrastructure provisioning',
      'Gained hands-on exposure to Azure DevOps and CI/CD workflows',
      'Performed cloud monitoring, troubleshooting, and infrastructure maintenance',
    ],
    stack: ['Microsoft Azure', 'Terraform (IaC)', 'Azure DevOps', 'CI/CD', 'Python', 'Git'],
    pipelineSnippet: {
      filename: 'azure-pipeline.yml',
      lines: [
        'trigger: [ main ]',
        'pool: { vmImage: "ubuntu-latest" }',
        'steps:',
        '  - script: python -m pytest tests/',
        '    displayName: "Run Python Validation Suite"',
        '  - task: TerraformCLI@0',
        '    inputs:',
        '      command: "plan"',
        '      environmentServiceName: "azure-prod-conn"',
      ],
    },
  },
];

export const education = [
  {
    academy: 'Dr. D.Y. Patil Vidyapeeth',
    degree: 'Masters in Computer Application (MCA)',
    location: 'Pune',
    period: '2025 – 2027',
    achievement: 'CGPA 9.4',
    percent: 94,
    current: true,
    focus: [
      'Advanced Software Engineering & Distributed Cloud Systems',
      'Database Management Systems & Applied Machine Learning',
    ],
  },
  {
    academy: "Maeer's MIT Arts Commerce & Science College",
    degree: 'B.Sc. Computer Science',
    location: 'Alandi',
    period: '2022 – 2025',
    achievement: 'CGPA 8.95',
    percent: 89.5,
    current: false,
    focus: [
      'Object-Oriented Programming, Data Structures & Algorithms',
      'Operating Systems, Computer Networks & Relational SQL',
    ],
  },
];

export const stationMeta: Record<StationId, StationMeta> = {
  lore: {
    id: 'lore',
    code: '01 // INFO (LORE)',
    label: 'INFO • LORE',
    shortLabel: 'Info (Lore)',
    statusText: 'Aditya Adhav • Lv.99',
    subtitle: 'Cloud / Software Engineer',
    accent: 'emerald',
  },
  guild: {
    id: 'guild',
    code: '02 // WORK EXP (GUILD)',
    label: 'WORK EXP • GUILD',
    shortLabel: 'Work Exp (Guild)',
    statusText: 'LTM • June 2025–Present',
    subtitle: 'Cloud & Infrastructure Engineering Experience',
    accent: 'cyan',
  },
  quests: {
    id: 'quests',
    code: '03 // PROJECTS (QUESTS)',
    label: 'PROJECTS • QUESTS',
    shortLabel: 'Projects (Quests)',
    statusText: '4 Quests • Active',
    subtitle: 'Drift-Guard, Volume Indicator, Data Extractor & Car Rental',
    accent: 'violet',
  },
  training: {
    id: 'training',
    code: '04 // EDUCATION (TRAINING)',
    label: 'EDUCATION • TRAINING',
    shortLabel: 'Education (Training)',
    statusText: 'MCA 9.4 • B.Sc. 8.95',
    subtitle: 'Academic Foundations & Training Grounds',
    accent: 'amber',
  },
};

/**
 * Strictly ordered as requested:
 * 1. Drift-Guard AI Agent
 * 2. Volume Indicator
 * 3. AI Data Extractor
 * 4. Car Rental Portal
 */
export const projectQuests: ProjectQuest[] = [
  {
    id: 'drift-guard',
    shortLabel: 'Drift-Guard',
    name: 'Drift-Guard AI Agent',
    rank: 'S',
    subtitle: 'AI-Powered Cloud Drift Detection & Auto-Remediation',
    description:
      'AI-powered infrastructure drift detection and auto-remediation agent. Acts as an intelligent digital twin that inspects Terraform state against live AWS infrastructure and synthesizes validated HCL fixes.',
    github: 'https://github.com/Aditya-adhav/Drift-Guard-AI-Agent',
    objectives: [
      'Built Python-based cloud security tool to detect AWS infrastructure drift using Terraform state & plan diffs',
      'Developed AI remediation pipeline analyzing drift deltas and generating validated HCL patches via OpenAI/Ollama',
      'Containerized runtime with Docker including cross-platform Terraform CLI execution',
      'Built Streamlit Human-in-the-Loop (HITL) control console for reviewing and applying AI-generated fixes',
    ],
    techStack: [
      { name: 'Python', role: 'Agent Orchestrator & Diff Engine', proficiency: 95 },
      { name: 'Terraform', role: 'State Inspection & HCL Validation', proficiency: 80 },
      { name: 'AWS', role: 'Live Cloud Target Environment', proficiency: 65 },
      { name: 'OpenAI / Ollama', role: 'HCL Remediation Reasoning', proficiency: 80 },
      { name: 'Docker', role: 'Cross-Platform Sandbox Runtime', proficiency: 85 },
      { name: 'Streamlit', role: 'Human-in-the-Loop Review UI', proficiency: 80 },
    ],
    kpis: [
      { label: 'Quest Rank', value: 'Rank S', sub: 'Flagship Agent', percent: 98 },
      { label: 'Guardrail', value: 'HITL', sub: 'Human Approval Gate', percent: 96 },
      { label: 'HCL Check', value: 'Validated', sub: 'terraform validate', percent: 94 },
      { label: 'Runtime', value: 'Docker', sub: 'Isolated Sandbox', percent: 90 },
    ],
    architecture: [
      {
        id: 'aws-state',
        title: 'AWS + TF State',
        subtitle: 'Live Infra vs Desired HCL',
        badge: 'DETECT',
        accent: 'cyan',
        detail:
          'Executes Terraform plan checks against live AWS infrastructure to surface out-of-band console edits and security drift.',
      },
      {
        id: 'diff-agent',
        title: 'Drift Analyzer',
        subtitle: 'Parses Plan JSON Deltas',
        badge: 'PARSE',
        accent: 'indigo',
        detail:
          'Extracts structured resource attribute diffs from Terraform plan output inside a cross-platform Docker execution sandbox.',
      },
      {
        id: 'llm-fix',
        title: 'AI Remediation',
        subtitle: 'OpenAI / Ollama HCL Patch',
        badge: 'SYNTHESIZE',
        accent: 'violet',
        detail:
          'Synthesizes minimal HCL patches to reconcile drift and runs terraform validate checks before queuing any fix.',
      },
      {
        id: 'hitl',
        title: 'Streamlit HITL',
        subtitle: 'Validate & Approve Apply',
        badge: 'GOVERN',
        accent: 'emerald',
        detail:
          'Human-in-the-Loop console letting engineers inspect diffs, review generated HCL, and approve remediation.',
      },
    ],
    codePreview: {
      filename: 'drift_guard.py',
      language: 'python',
      lines: [
        'drift_report = terraform.plan(detailed_exitcode=True)',
        'if drift_report.has_drift:',
        '    hcl_patch = llm_agent.propose_fix(drift_report.diff_json)',
        '    if terraform.validate(hcl_patch):',
        '        streamlit_hitl.queue_for_approval(hcl_patch)',
      ],
    },
  },
  {
    id: 'volume-indicator',
    shortLabel: 'Volume Indicator',
    name: 'Volume Indicator',
    rank: 'A',
    subtitle: 'Real-Time NSE Equity Volume Anomaly Scanner & Terminal',
    description:
      'Real-time NSE equity volume anomaly scanner and pro monitoring terminal built with FastAPI, Upstox WebSocket V3, and SQLite. Monitors up to 2,500 active NSE cash equities live, compares volume against 20-trading-day baselines, ranks Top 10 momentum movers, and dispatches Telegram & desktop alerts.',
    github: 'https://github.com/Aditya-adhav/Volume-Indicator',
    objectives: [
      'Streams live full-mode market data (vtt) across 2,500 filtered NSE cash equities via batched Upstox WebSocket V3 subscriptions',
      'Builds authentic 20-trading-day average volume baselines (avg_volume_20d) via parallel Upstox Historical Candle API fetches and SQLite storage',
      'Ranks Top 10 relative-volume gainers continuously and guards against weekends/holidays using NSE_EQ market_info status checks',
      'Logs spike alerts with 10-minute cooldowns to SQLite while triggering Web Audio terminal chimes, Windows toast notifications (plyer), and Telegram Markdown alerts',
    ],
    techStack: [
      { name: 'Python', role: 'Async VolumeAnalyzer & 20-Day Baseline Engine', proficiency: 95 },
      { name: 'FastAPI', role: 'REST Endpoints, Live Controls & Upstox OAuth2', proficiency: 90 },
      { name: 'Upstox WebSocket V3', role: 'MarketDataStreamerV3 Ticks & Historical Candles', proficiency: 85 },
      { name: 'SQLite', role: 'Instrument Baselines, Alert Logs & Token Store', proficiency: 85 },
      { name: 'Telegram Bot + Plyer', role: 'Multi-Channel Push Alerts & Desktop Toasts', proficiency: 85 },
      { name: 'Tailwind CSS + Web Audio', role: 'Light/Dark Terminal UI, Top 10 Gainers & CSV Export', proficiency: 80 },
    ],
    kpis: [
      { label: 'Quest Rank', value: 'Rank A', sub: 'Live Market Terminal', percent: 94 },
      { label: 'Coverage', value: '2,500', sub: 'Active NSE Equities', percent: 95 },
      { label: 'Baseline', value: '20-Day', sub: 'Historical Avg Volume', percent: 90 },
      { label: 'Alert Guard', value: '10 Min', sub: 'Per-Symbol Cooldown', percent: 92 },
    ],
    architecture: [
      {
        id: 'upstox-baseline',
        title: '20-Day Baseline',
        subtitle: 'NSE Master + Candles API',
        badge: 'SYNC',
        accent: 'cyan',
        detail:
          'Filters 2,500 active NSE cash equities from Upstox master data and populates 20-trading-day avg_volume_20d baselines in SQLite.',
      },
      {
        id: 'ws-stream',
        title: 'WebSocket V3 Feed',
        subtitle: 'Batched NSE_EQ Streamer',
        badge: 'STREAM',
        accent: 'indigo',
        detail:
          'Streams real-time full-mode volume ticks via MarketDataStreamerV3 and validates NSE_EQ NORMAL_OPEN status before evaluating spikes.',
      },
      {
        id: 'volume-analyzer',
        title: 'VolumeAnalyzer',
        subtitle: 'Spike Detection & Top 10',
        badge: 'ANALYZE',
        accent: 'violet',
        detail:
          'Compares cumulative traded volume against 20-day baselines, updates Top 10 momentum movers, and enforces 10-minute alert cooldowns.',
      },
      {
        id: 'multi-alerts',
        title: 'Terminal & Alerts',
        subtitle: 'FastAPI UI • Telegram • Toast',
        badge: 'NOTIFY',
        accent: 'emerald',
        detail:
          'Serves the Pro Terminal dashboard with dynamic threshold presets, Web Audio alert chimes, CSV export, SQLite audit history, and Telegram notifications.',
      },
    ],
    codePreview: {
      filename: 'analyzer.py',
      language: 'python',
      lines: [
        'target_volume = avg_20d * (1 + (self.spike_threshold_pct / 100.0))',
        'if today_vol >= target_volume and (current_time - last_alert) > 600:',
        '    self._trigger_alert(instrument_key, today_vol, avg_20d, gain_pct)',
        '    self.last_alert_time[instrument_key] = current_time',
      ],
    },
  },
  {
    id: 'data-extractor',
    shortLabel: 'Data Extractor',
    name: 'AI Data Extractor',
    rank: 'A',
    subtitle: 'Multi-Format Structured JSON Extraction Engine',
    description:
      'AI application engineered to extract validated structured JSON from raw text, PDFs, Word documents, spreadsheets, and emails with automatic schema validation and retry loops.',
    github: 'https://github.com/Aditya-adhav',
    objectives: [
      'Built Python-based AI application for structured data extraction across text, PDF, Word, Excel, and email files',
      'Developed asynchronous REST APIs with FastAPI and persisted extraction history in PostgreSQL',
      'Implemented strict output schema validation with automatic retries for malformed LLM responses',
      'Containerized full stack with Docker Compose and integrated Swagger UI for interactive API testing',
    ],
    techStack: [
      { name: 'FastAPI', role: 'REST API & Swagger Docs', proficiency: 85 },
      { name: 'Python', role: 'Document Parsing & Pipelines', proficiency: 95 },
      { name: 'PostgreSQL', role: 'Extraction Audit & Storage', proficiency: 80 },
      { name: 'Ollama', role: 'Local LLM Inference Engine', proficiency: 80 },
      { name: 'Docker', role: 'Multi-Container Compose Stack', proficiency: 85 },
      { name: 'React + TypeScript', role: 'Interactive Upload Client', proficiency: 70 },
    ],
    kpis: [
      { label: 'Quest Rank', value: 'Rank A', sub: 'Production Stack', percent: 90 },
      { label: 'Input Formats', value: '5 Types', sub: 'PDF/DOCX/XLS/EML/TXT', percent: 88 },
      { label: 'Retry Guard', value: 'Auto', sub: 'Schema Validation', percent: 94 },
      { label: 'API Docs', value: 'Swagger', sub: 'OpenAPI Ready', percent: 92 },
    ],
    architecture: [
      {
        id: 'ingest',
        title: 'Multi-Format Ingest',
        subtitle: 'PDF • Word • Sheets • Email',
        badge: 'INPUT',
        accent: 'cyan',
        detail:
          'Normalizes heterogeneous documents (PDF, DOCX, Excel, plain text, and email bodies) into clean prompt-ready text blocks.',
      },
      {
        id: 'fastapi',
        title: 'FastAPI Service',
        subtitle: 'Async Router & Swagger UI',
        badge: 'API',
        accent: 'indigo',
        detail:
          'Handles multipart uploads, request validation, and interactive OpenAPI/Swagger documentation inside Docker Compose.',
      },
      {
        id: 'ollama',
        title: 'Ollama + Validator',
        subtitle: 'JSON Extraction + Auto Retry',
        badge: 'AI CORE',
        accent: 'violet',
        detail:
          'Prompts local Ollama models for structured JSON and automatically retries whenever schema validation fails.',
      },
      {
        id: 'postgres',
        title: 'PostgreSQL Store',
        subtitle: 'Versioned Extraction Logs',
        badge: 'DATA',
        accent: 'emerald',
        detail:
          'Persists extracted records, source metadata, and validation status in PostgreSQL for auditability.',
      },
    ],
    codePreview: {
      filename: 'extractor_api.py',
      language: 'python',
      lines: [
        '@app.post("/extract", response_model=ExtractionResult)',
        'async def extract_document(file: UploadFile, db: Session = Depends(get_db)):',
        '    raw_text = parse_multiformat(await file.read(), file.filename)',
        '    payload = extract_with_retry(raw_text, schema=TargetSchema, max_retries=3)',
        '    return save_extraction_history(db, file.filename, payload)',
      ],
    },
  },
  {
    id: 'car-rental',
    shortLabel: 'Car Rental',
    name: 'Car Rental Portal',
    rank: 'B',
    subtitle: 'Full-Stack Vehicle & Booking Management Platform',
    description:
      'End-to-end vehicle rental management platform featuring dedicated customer and administrator dashboards, role-based authentication, fleet catalog management, and booking workflows.',
    github: 'https://github.com/Aditya-adhav/Car-Rental-Portal',
    objectives: [
      'Built full-stack web application for end-to-end vehicle rental and fleet availability management',
      'Implemented dual Customer and Admin dashboards with secure user authentication & sessions',
      'Developed comprehensive booking lifecycle engine with MySQL relational schema',
    ],
    techStack: [
      { name: 'PHP', role: 'Server Routing & Business Logic', proficiency: 60 },
      { name: 'MySQL', role: 'Relational Fleet & Booking DB', proficiency: 75 },
      { name: 'JavaScript', role: 'Interactive Client Controls', proficiency: 75 },
      { name: 'HTML5 / CSS3', role: 'Responsive Portal Interfaces', proficiency: 85 },
    ],
    kpis: [
      { label: 'Quest Rank', value: 'Rank B', sub: 'Full-Stack Web', percent: 82 },
      { label: 'Portals', value: '2 Roles', sub: 'Customer + Admin', percent: 88 },
      { label: 'Database', value: 'MySQL', sub: 'Relational Bookings', percent: 84 },
      { label: 'Auth Flow', value: 'Session', sub: 'Role Guarded', percent: 85 },
    ],
    architecture: [
      {
        id: 'portal-ui',
        title: 'Dual Web Portals',
        subtitle: 'Customer Browse • Admin Console',
        badge: 'CLIENT',
        accent: 'cyan',
        detail:
          'Dedicated interfaces allowing customers to browse vehicles and book rentals while admins manage fleet inventory.',
      },
      {
        id: 'auth-guard',
        title: 'PHP Auth Layer',
        subtitle: 'Session & Role Validation',
        badge: 'AUTH',
        accent: 'indigo',
        detail:
          'Server-side PHP session authentication isolating customer actions from administrator fleet controls.',
      },
      {
        id: 'booking-core',
        title: 'Booking Engine',
        subtitle: 'Availability & Status Flow',
        badge: 'LOGIC',
        accent: 'violet',
        detail:
          'Validates reservation date windows, prevents overlapping bookings, and tracks booking status.',
      },
      {
        id: 'mysql-db',
        title: 'MySQL Database',
        subtitle: 'Users • Fleet • Reservations',
        badge: 'STORAGE',
        accent: 'emerald',
        detail:
          'Relational MySQL schema linking customer accounts, vehicle specifications, and confirmed bookings.',
      },
    ],
    codePreview: {
      filename: 'booking_guard.sql',
      language: 'sql',
      lines: [
        'SELECT v.id, v.model, v.daily_rate',
        'FROM vehicles v',
        'LEFT JOIN bookings b ON v.id = b.vehicle_id',
        '  AND b.status = "CONFIRMED"',
        '  AND NOT (b.end_date < ? OR b.start_date > ?)',
        'WHERE b.id IS NULL;',
      ],
    },
  },
];

export const skillConstellation: SkillNode[] = [
  // === TOP-LEFT: CLOUD & IaC ===
  {
    id: 'azure',
    name: 'Microsoft Azure',
    shortLabel: 'Azure Cloud',
    category: 'Cloud',
    categoryCode: 'WIS',
    mastery: 80,
    branch: 'cloud-iac',
    parentId: 'core',
    x: 295,
    y: 192,
    icon: 'Cloud',
    summary:
      'Configured Azure cloud resources, identity boundaries, and monitoring in production at LTM.',
    linkedStations: ['guild', 'lore'],
  },
  {
    id: 'terraform',
    name: 'Terraform (IaC)',
    category: 'DevOps',
    categoryCode: 'DEF',
    mastery: 80,
    branch: 'cloud-iac',
    parentId: 'azure',
    x: 130,
    y: 122,
    icon: 'Layers',
    summary:
      'Declarative HCL provisioning, state management, and automated drift detection.',
    linkedStations: ['quests', 'guild'],
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    category: 'DevOps',
    categoryCode: 'DEF',
    mastery: 65,
    branch: 'cloud-iac',
    parentId: 'azure',
    x: 108,
    y: 250,
    icon: 'Boxes',
    summary: 'Container scheduling, manifests, and resilient service orchestration.',
    linkedStations: ['guild'],
  },
  {
    id: 'aws',
    name: 'AWS',
    category: 'Cloud',
    categoryCode: 'WIS',
    mastery: 65,
    branch: 'cloud-iac',
    parentId: 'terraform',
    x: 268,
    y: 64,
    icon: 'Server',
    summary:
      'Target cloud environment for Drift-Guard AI Agent state comparisons and security checks.',
    linkedStations: ['quests'],
  },

  // === TOP-RIGHT: PYTHON & DEVOPS AUTOMATION ===
  {
    id: 'python',
    name: 'Python Automation',
    category: 'Programming',
    categoryCode: 'STR',
    mastery: 95,
    branch: 'devops-auto',
    parentId: 'core',
    x: 705,
    y: 192,
    icon: 'Terminal',
    summary:
      'Primary language for cloud automation, AI agents, FastAPI services, and CLI tooling.',
    linkedStations: ['quests', 'guild', 'lore'],
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'DevOps',
    categoryCode: 'DEF',
    mastery: 85,
    branch: 'devops-auto',
    parentId: 'python',
    x: 870,
    y: 122,
    icon: 'Container',
    summary:
      'Containerized Drift-Guard AI and AI Data Extractor with reproducible Docker Compose setups.',
    linkedStations: ['quests'],
  },
  {
    id: 'cicd',
    name: 'Azure DevOps & CI/CD',
    shortLabel: 'CI/CD Pipelines',
    category: 'DevOps',
    categoryCode: 'DEF',
    mastery: 80,
    branch: 'devops-auto',
    parentId: 'python',
    x: 892,
    y: 250,
    icon: 'GitBranch',
    summary:
      'Automated build, validation, and release pipelines across Git and Azure DevOps.',
    linkedStations: ['guild'],
  },
  {
    id: 'scripting',
    name: 'PowerShell & Bash',
    category: 'Programming',
    categoryCode: 'STR',
    mastery: 75,
    branch: 'devops-auto',
    parentId: 'docker',
    x: 732,
    y: 64,
    icon: 'Code2',
    summary: 'Cross-platform shell scripting for Windows Azure ops and Linux containers.',
    linkedStations: ['guild', 'lore'],
  },

  // === BOTTOM-LEFT: AI & FRAMEWORKS ===
  {
    id: 'ai-llms',
    name: 'OpenAI & Ollama LLMs',
    shortLabel: 'AI / LLMs',
    category: 'Frameworks',
    categoryCode: 'DEX',
    mastery: 80,
    branch: 'ai-backend',
    parentId: 'core',
    x: 288,
    y: 392,
    icon: 'Sparkles',
    summary:
      'Structured LLM extraction with schema retries and AI-generated HCL drift remediation.',
    linkedStations: ['quests'],
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    category: 'Frameworks',
    categoryCode: 'DEX',
    mastery: 85,
    branch: 'ai-backend',
    parentId: 'ai-llms',
    x: 118,
    y: 368,
    icon: 'Zap',
    summary: 'High-throughput typed REST APIs with OpenAPI/Swagger validation.',
    linkedStations: ['quests'],
  },
  {
    id: 'streamlit',
    name: 'Streamlit',
    category: 'Frameworks',
    categoryCode: 'DEX',
    mastery: 80,
    branch: 'ai-backend',
    parentId: 'ai-llms',
    x: 132,
    y: 505,
    icon: 'LayoutDashboard',
    summary:
      'Human-in-the-Loop interactive control console for Drift-Guard AI approvals.',
    linkedStations: ['quests'],
  },
  {
    id: 'react-next',
    name: 'React & Next.js',
    category: 'Frameworks',
    categoryCode: 'DEX',
    mastery: 70,
    branch: 'ai-backend',
    parentId: 'fastapi',
    x: 298,
    y: 525,
    icon: 'Globe',
    summary: 'Modern interactive frontends with TypeScript, Three.js, and Framer Motion.',
    linkedStations: ['quests', 'lore'],
  },

  // === BOTTOM-RIGHT: SOFTWARE ENG & DATA ===
  {
    id: 'oop-rest',
    name: 'OOP & REST APIs',
    category: 'Software Eng',
    categoryCode: 'INT',
    mastery: 90,
    branch: 'core-data',
    parentId: 'core',
    x: 712,
    y: 392,
    icon: 'Cpu',
    summary:
      'Clean modular architecture, debugging rigor, and resilient service interfaces.',
    linkedStations: ['quests', 'training'],
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Data',
    categoryCode: 'VIT',
    mastery: 80,
    branch: 'core-data',
    parentId: 'oop-rest',
    x: 882,
    y: 368,
    icon: 'Database',
    summary: 'Persistent audit logs and structured extraction storage in AI Data Extractor.',
    linkedStations: ['quests', 'training'],
  },
  {
    id: 'git-clean',
    name: 'Git & Clean Code',
    category: 'DevOps',
    categoryCode: 'DEF',
    mastery: 90,
    branch: 'core-data',
    parentId: 'oop-rest',
    x: 868,
    y: 505,
    icon: 'ShieldCheck',
    summary: 'Disciplined version control, troubleshooting, and maintainable engineering.',
    linkedStations: ['guild', 'quests'],
  },
  {
    id: 'mysql-php',
    name: 'MySQL & Web Core',
    category: 'Data',
    categoryCode: 'VIT',
    mastery: 75,
    branch: 'core-data',
    parentId: 'postgresql',
    x: 702,
    y: 525,
    icon: 'HardDrive',
    summary: 'Relational booking schemas and full-stack vehicle rental workflows.',
    linkedStations: ['quests', 'training'],
  },
];

export const certificates: CertificateItem[] = [
  {
    id: 'azure-fundamentals',
    title: 'Microsoft Certified: Azure Fundamentals',
    issuer: 'Microsoft',
    recipient: 'Aditya Adhav',
    earnedOn: 'November 29, 2026',
    credentialId: 'C0EDDF3C18FBF33F',
    certificationNumber: '12A3CT-F6B744',
    status: 'Online Verifiable',
    verifyUrl:
      'https://learn.microsoft.com/en-us/users/adityaaditya-0403/credentials/certification/azure-fundamentals?tab=credentials-tab',
    imageUrl: '/certificates/azure-fundamentals.jpg',
    pdfUrl: '/certificates/azure-fundamentals.pdf',
    topics: [
      'Microsoft Azure',
      'Cloud Computing Concepts',
      'Azure Architecture & Services',
      'Cloud Governance & Security',
    ],
  },
];
