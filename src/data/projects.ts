export type ProjectStatus = 'live' | 'complete' | 'dev' | 'planned';

export type Project = {
  slug: string;
  index: string;
  title: string;
  /** Product name used inside the project's own repository, if any. */
  codename?: string;
  shortTitle: [string, string];
  status: ProjectStatus;
  blurb: string;
  intro: string;
  objectivesLabel: string;
  objectives: string[];
  /** Measured results quoted from the project's own README / reports. */
  results?: Array<{ value: string; label: string }>;
  stack: string[];
  liveUrl?: string;
  apiDocsUrl?: string;
  repoUrl: string;
  /** Real captures of the running app (files live in public/images/projects/<slug>/). */
  screenshots?: Array<{ src: string; caption: string }>;
  /** Short honesty / scope note shown on the detail page. */
  disclaimer?: string;
  visual: 'telemetry' | 'strategy' | 'assistant' | 'explorer';
};

export const statusMeta: Record<ProjectStatus, { label: string; dot: string; text: string; note: string }> = {
  live: { label: 'Live project', dot: 'bg-live', text: 'text-live', note: 'Built and publicly deployed. Free hosting can take up to a minute to wake up.' },
  complete: { label: 'Complete · runs locally', dot: 'bg-dev', text: 'text-dev', note: 'Built and tested. Source code is public; no public deployment yet.' },
  dev: { label: 'In development', dot: 'bg-dev', text: 'text-dev', note: 'Work in progress. Features listed are planned, not shipped.' },
  planned: { label: 'Planned', dot: 'bg-plan', text: 'text-plan', note: 'Planned project. Development has not started yet.' },
};

const shots = (slug: string, items: Array<[string, string]>) =>
  items.map(([file, caption]) => ({ src: `/images/projects/${slug}/${file}`, caption }));

export const projects: Project[] = [
  {
    slug: 'f1-telemetry',
    index: '01',
    title: 'F1 Telemetry Analytics Platform',
    shortTitle: ['F1 Telemetry', 'Analytics Platform'],
    status: 'live',
    blurb: 'Ingest, align and compare real F1 telemetry: lap deltas, tyre degradation and race replay.',
    intro:
      'An end-to-end telemetry platform built on public F1 data (FastF1, Jolpica, OpenF1). A repeatable ingestion pipeline stores sessions as Parquet and PostgreSQL, a FastAPI service exposes the analysis, and a React dashboard visualises it.',
    objectivesLabel: 'What it does',
    objectives: [
      'Idempotent ingestion CLI with SHA-256 manifests to detect corrupt or partial files.',
      'Distance-aligned lap comparison on a 10 m grid, with a delta trace and 20 mini-sectors.',
      'Tyre degradation analysis with regression confidence intervals.',
      'Qualifying pace trends across sessions.',
      'Race replay streamed to the browser over WebSocket.',
      'Typed REST API with self-documenting OpenAPI docs.',
    ],
    results: [
      { value: '2.18M', label: 'telemetry samples ingested (5 sessions, 3,133 laps)' },
      { value: '~235×', label: 'faster Parquet reload vs cold fetch (0.21 s vs 49.5 s)' },
      { value: '93.8%', label: 'test coverage across 83 tests' },
    ],
    stack: ['Python', 'FastF1', 'pandas', 'SciPy', 'Parquet', 'PostgreSQL', 'FastAPI', 'WebSocket', 'React', 'TypeScript', 'Tailwind', 'Plotly', 'Docker'],
    liveUrl: 'https://f1telemetryanalyticsplatform.netlify.app',
    apiDocsUrl: 'https://f1tel-api.onrender.com/docs',
    repoUrl: 'https://github.com/BondapalliPraneeth/F1-Telemetry-Analytics-Platform',
    visual: 'telemetry',
  },
  {
    slug: 'race-strategy',
    index: '02',
    title: 'Race Strategy & Lap-Time Prediction',
    shortTitle: ['Race Strategy &', 'Lap-Time Prediction'],
    status: 'complete',
    blurb: 'Predict lap times with calibrated intervals and optimise pit strategy.',
    intro:
      'A machine-learning system that predicts lap times with calibrated uncertainty, models tyre degradation and searches for the fastest pit strategy, with Monte Carlo simulation to test strategies against randomness.',
    objectivesLabel: 'What it does',
    objectives: [
      'Lap-time prediction with a quantile gradient-boosting model.',
      'Conformal prediction intervals so uncertainty is calibrated, not guessed.',
      'Tyre degradation modelling per stint.',
      'Dynamic-programming pit-strategy optimiser.',
      'Monte Carlo race simulation to compare strategies.',
      'Model evaluation and comparison page in the UI.',
    ],
    results: [
      { value: '806 ms', label: 'lap-time MAE on held-out 2025 races' },
      { value: '1,541 ms', label: 'circuit-median baseline MAE (≈48% lower error)' },
      { value: '0.80', label: 'measured coverage of the 80% prediction interval' },
    ],
    stack: ['Python', 'scikit-learn', 'FastAPI', 'PostgreSQL', 'React', 'TypeScript', 'Vite', 'Recharts', 'Docker', 'Playwright'],
    repoUrl: 'https://github.com/BondapalliPraneeth/F1-Race-Strategy-and-Lap-Time-Prediction',
    screenshots: shots('race-strategy', [
      ['01-analysis.png', 'Race analysis'],
      ['02-predict.png', 'Lap-time prediction with intervals'],
      ['04-optimize.png', 'Pit-strategy optimiser'],
      ['05-simulate.png', 'Monte Carlo simulation'],
    ]),
    visual: 'strategy',
  },
  {
    slug: 'ai-race-engineer',
    index: '03',
    title: 'AI Race Engineer Assistant',
    codename: 'ApexMind',
    shortTitle: ['AI Race Engineer', 'Assistant'],
    status: 'live',
    blurb: 'Telemetry, prediction and a tool-calling AI engineer on real 2024 race data.',
    intro:
      'ApexMind is a motorsport analytics platform built on real 2024 race data from the public OpenF1 API. It combines telemetry analysis, driver comparison, lap-time prediction and a strategy simulator with an AI race engineer whose answers are checked against tool outputs.',
    objectivesLabel: 'What it does',
    objectives: [
      'Session explorer across 24 real 2024 races.',
      'Telemetry: speed, throttle, brake, gear and RPM against distance, with corner detection.',
      'Driver comparison with cumulative delta and mini-sector gains.',
      'XGBoost next-lap prediction with SHAP explanations.',
      'Strategy simulator with degradation model and safety-car scenarios.',
      'Tool-calling AI race engineer; every number is verified against tool outputs.',
      'Downloadable PDF race reports.',
    ],
    results: [
      { value: '24', label: 'real 2024 races ingested from OpenF1' },
      { value: '0.386 s', label: 'XGBoost next-lap MAE vs 0.410 s baseline' },
      { value: '87%', label: 'backend test coverage (60 tests) + 11 end-to-end tests' },
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind', 'Plotly', 'TanStack Query', 'FastAPI', 'SQLAlchemy', 'PostgreSQL', 'XGBoost', 'SHAP', 'LLM tool calling', 'Docker'],
    liveUrl: 'https://f1-ai-race-engineer-assistant.bondapallipraneeth.workers.dev',
    apiDocsUrl: 'https://apexmind-api.onrender.com/docs',
    repoUrl: 'https://github.com/BondapalliPraneeth/F1-AI-Race-Engineer-Assistant',
    screenshots: shots('ai-race-engineer', [
      ['02-dashboard.png', 'Race dashboard'],
      ['03-telemetry.png', 'Telemetry analysis'],
      ['04-compare.png', 'Driver comparison'],
      ['08-ai-engineer.png', 'AI race engineer'],
    ]),
    visual: 'assistant',
  },
  {
    slug: '3d-car-explorer',
    index: '04',
    title: 'Interactive 3D F1 Car Engineering Explorer',
    codename: 'ApexVision 3D',
    shortTitle: ['3D F1 Car Engineering', 'Explorer'],
    status: 'complete',
    blurb: 'Select components on a 3D car, apply damage and see the modelled effect.',
    intro:
      'ApexVision 3D is a browser-based engineering explorer for an original, generic open-wheel car. Select any of 20 components, damage them with a severity slider and see the estimated effect on aerodynamics, tyres, brakes, cooling and lap time, computed by a Python engineering model.',
    objectivesLabel: 'What it does',
    objectives: [
      '3D viewer with 20 selectable components, exploded view, X-ray and camera presets.',
      'Engineering panel for each component: purpose, construction and failure modes.',
      'Damage slider (healthy to critical) and 11 preset scenarios.',
      'Coupled aero, tyre, brake and cooling models with a quasi-steady lap simulation.',
      'Dashboard of 13 Plotly charts, each with a data-table view.',
      'AI assistant with tool calling and an offline rule-based engine (no API key needed).',
    ],
    results: [
      { value: '20', label: 'selectable components on the 3D model' },
      { value: '13', label: 'engineering charts in the dashboard' },
      { value: '75', label: 'automated tests (50 backend, 17 frontend, 8 end-to-end)' },
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind', 'Three.js', 'React Three Fiber', 'Plotly', 'zustand', 'FastAPI', 'NumPy', 'SciPy', 'SQLAlchemy', 'PostgreSQL'],
    repoUrl: 'https://github.com/BondapalliPraneeth/F1-CAR-DESIGN',
    disclaimer:
      'All performance numbers in ApexVision 3D are model estimates from a simplified engineering model. They are not CFD and are not validated against any real car. The car is an original design.',
    visual: 'explorer',
  },
];

export const getProject = (slug?: string) => projects.find((p) => p.slug === slug);
