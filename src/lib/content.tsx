import { type LucideIcon, ArrowUpRight, AppWindow, BookOpen, Bot, Braces, BrainCircuit, Building2, ChartLine, Cloud, CodeXml, Cog, Compass, Database, FileText, Hammer, Headphones, Megaphone, Rocket, Search, Sparkles, TrendingUp, WandSparkles, Workflow } from 'lucide-react';
import { navigate } from '@/lib/router';
import type { Hue } from '@/lib/hues';

export type ServiceCategory = {
  id: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  items: string[];
  icon: LucideIcon;
  hue: Hue;
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'software',
    icon: CodeXml,
    hue: 'blue',
    index: '01',
    title: 'Software Engineering',
    tagline: 'Custom systems built for scale and longevity.',
    description:
      'Production-grade software engineered with rigor, from internal tooling to mission-critical platforms. We build applications that are maintainable, performant, and designed to evolve with your business.',
    items: [
      'Custom software development',
      'Web applications',
      'Full-stack development',
      'Backend engineering',
      'API development and integrations',
      'Enterprise software solutions',
    ],
  },
  {
    id: 'ai',
    icon: Sparkles,
    hue: 'violet',
    index: '02',
    title: 'AI & Intelligent Systems',
    tagline: 'Applied intelligence, grounded in real business context.',
    description:
      'Generative and retrieval-based AI systems designed for production. We build applications that reason over your data, assist your teams, and integrate cleanly into existing products and workflows.',
    items: [
      'Generative AI applications',
      'LLM-powered applications',
      'Retrieval-Augmented Generation',
      'AI copilots and assistants',
      'Model integration',
      'AI consulting',
    ],
  },
  {
    id: 'automation',
    icon: Workflow,
    hue: 'cyan',
    index: '03',
    title: 'Automation & Agentic Solutions',
    tagline: 'Workflows that operate, decide, and complete themselves.',
    description:
      'Intelligent automation that removes repetitive work and orchestrates complex operations. We design agent architectures and automated pipelines that are observable, controllable, and safe.',
    items: [
      'Business process automation',
      'AI-powered workflows',
      'Autonomous AI agents',
      'Multi-agent architectures',
      'Intelligent task orchestration',
      'Enterprise workflow integration',
    ],
  },
  {
    id: 'model',
    icon: BrainCircuit,
    hue: 'amber',
    index: '04',
    title: 'Model Engineering & Research',
    tagline: 'Specialized models, tuned to your domain.',
    description:
      'Custom model work for cases where off-the-shelf models fall short. We handle training, fine-tuning, evaluation, and inference optimization with an emphasis on measurable quality and cost efficiency.',
    items: [
      'Model training',
      'Fine-tuning',
      'Evaluation and optimization',
      'Custom model development',
      'Dataset preparation',
      'Inference optimization',
    ],
  },
  {
    id: 'marketing',
    icon: Megaphone,
    hue: 'rose',
    index: '05',
    title: 'AI Marketing',
    tagline: 'Growth engines powered by data and generative AI.',
    description:
      'Marketing systems that pair generative AI with automation and analytics to reach the right audience with the right message. We build content pipelines, personalization, and campaign workflows that stay on-brand, measurable, and under your control.',
    items: [
      'AI content generation at scale',
      'Personalization and audience segmentation',
      'Campaign automation',
      'SEO and content optimization',
      'Marketing analytics and attribution',
      'Conversational lead generation',
    ],
  },
];

export type Solution = {
  id: string;
  title: string;
  problem: string;
  approach: string;
  outcome: string;
  domain: string;
  icon: LucideIcon;
  hue: Hue;
};

export const SOLUTIONS: Solution[] = [
  {
    id: 'support',
    icon: Headphones,
    hue: 'blue',
    domain: 'Customer Experience',
    title: 'Intelligent Customer Support Systems',
    problem: 'Support teams are overwhelmed by repetitive inquiries, slow response times, and inconsistent answers across channels.',
    approach: 'We deploy retrieval-augmented assistants grounded in your knowledge base, with human handoff and full observability.',
    outcome: 'Faster resolution, consistent answers, and support teams freed to focus on complex, high-value conversations.',
  },
  {
    id: 'knowledge',
    icon: BookOpen,
    hue: 'violet',
    domain: 'Knowledge Management',
    title: 'Enterprise Knowledge Assistants',
    problem: 'Critical knowledge is scattered across documents, wikis, and systems, making it hard to find and trust.',
    approach: 'We build secure assistants that search, synthesize, and cite across your internal sources with access controls.',
    outcome: 'Faster answers for employees, reduced duplicate work, and a single entry point to organizational knowledge.',
  },
  {
    id: 'operations',
    icon: Cog,
    hue: 'cyan',
    domain: 'Operations',
    title: 'AI-Powered Business Operations',
    problem: 'Operations rely on manual coordination, disconnected tools, and time-consuming handoffs.',
    approach: 'We orchestrate workflows across your existing stack with intelligent automation and conditional logic.',
    outcome: 'Reduced manual overhead, fewer errors, and operations that scale without proportional headcount.',
  },
  {
    id: 'documents',
    icon: FileText,
    hue: 'amber',
    domain: 'Document Processing',
    title: 'Automated Document Processing',
    problem: 'High-volume documents require manual extraction, classification, and routing.',
    approach: 'We combine vision, language models, and validation pipelines to extract and structure document data accurately.',
    outcome: 'Faster processing, structured data downstream, and reduced manual handling of repetitive document workflows.',
  },
  {
    id: 'sales',
    icon: TrendingUp,
    hue: 'emerald',
    domain: 'Revenue',
    title: 'Sales & Marketing Automation',
    problem: 'Lead routing, follow-ups, and reporting consume time and suffer from inconsistency.',
    approach: 'We automate lead qualification, enrichment, and multi-step outreach with measurable handoffs to your CRM.',
    outcome: 'More consistent pipeline motion, faster follow-up, and clearer visibility into revenue activity.',
  },
  {
    id: 'marketing-content',
    icon: Megaphone,
    hue: 'rose',
    domain: 'Marketing',
    title: 'AI Content & Personalization Engines',
    problem: 'Marketing teams cannot produce enough on-brand content to personalize campaigns for every audience, channel, and market.',
    approach: 'We build generative content pipelines grounded in your brand guidelines and customer data, with human review and performance feedback loops.',
    outcome: 'Relevant campaigns shipped faster, a consistent brand voice across markets, and clear attribution of what actually drives results.',
  },
  {
    id: 'agents',
    icon: Bot,
    hue: 'violet',
    domain: 'Autonomous Systems',
    title: 'Custom AI Agents',
    problem: 'Teams need systems that can take multi-step actions, not just answer questions.',
    approach: 'We design task-specific agents with scoped tools, guardrails, and human-in-the-loop checkpoints.',
    outcome: 'Repeatable multi-step work handled autonomously, with oversight and control where it matters.',
  },
  {
    id: 'analytics',
    icon: ChartLine,
    hue: 'blue',
    domain: 'Data Intelligence',
    title: 'Predictive Analytics Systems',
    problem: 'Decisions rely on lagging indicators and intuition rather than forward-looking signal.',
    approach: 'We build forecasting and anomaly-detection pipelines on top of your operational data.',
    outcome: 'Earlier signal on trends and risks, supporting more confident planning and allocation.',
  },
  {
    id: 'data',
    icon: Database,
    hue: 'cyan',
    domain: 'Data Processing',
    title: 'Intelligent Data Processing',
    problem: 'Raw data is messy, unstructured, and slow to turn into something usable.',
    approach: 'We build pipelines that clean, classify, and enrich data at scale with model-assisted processing.',
    outcome: 'Cleaner data flowing into your systems with less manual preparation and faster time to insight.',
  },
  {
    id: 'copilot',
    icon: WandSparkles,
    hue: 'rose',
    domain: 'Productivity',
    title: 'Internal Business Copilots',
    problem: 'Employees context-switch across many tools to complete common tasks.',
    approach: 'We build copilots embedded in existing workflows that draft, retrieve, and act on behalf of users.',
    outcome: 'Less time on routine work, more consistent output, and a measurable lift in day-to-day productivity.',
  },
  {
    id: 'enterprise',
    icon: Building2,
    hue: 'amber',
    domain: 'Custom Platforms',
    title: 'Custom Enterprise Applications',
    problem: 'Generic software does not fit unique processes, and off-the-shelf tools force compromise.',
    approach: 'We engineer tailored applications around your actual workflows, with the integrations you need.',
    outcome: 'Software that fits the business instead of the business bending to fit the software.',
  },
];

export const TECH_STACK: { group: string; items: string[]; icon: LucideIcon; hue: Hue }[] = [
  { group: 'Languages', icon: Braces, hue: 'blue', items: ['Python', 'TypeScript', 'Go', 'Rust'] },
  { group: 'Application', icon: AppWindow, hue: 'violet', items: ['React', 'Next.js', 'Node.js', 'FastAPI'] },
  { group: 'Data', icon: Database, hue: 'cyan', items: ['PostgreSQL', 'Vector Databases', 'Redis', 'Snowflake'] },
  { group: 'Infrastructure', icon: Cloud, hue: 'amber', items: ['AWS', 'Docker', 'Kubernetes', 'Terraform'] },
  { group: 'AI & Models', icon: BrainCircuit, hue: 'rose', items: ['OpenAI', 'Anthropic', 'LangChain', 'LlamaIndex'] },
  { group: 'Automation', icon: Workflow, hue: 'emerald', items: ['n8n', 'Temporal', 'Multi-Agent Systems', 'RAG'] },
];

export const PROCESS_STEPS = [
  {
    index: '01',
    title: 'Discover',
    icon: Search,
    description: 'Understand the business, requirements, and opportunities before any code is written.',
  },
  {
    index: '02',
    title: 'Architect',
    icon: Compass,
    description: 'Design the right technical approach and solution architecture for the problem.',
  },
  {
    index: '03',
    title: 'Engineer',
    icon: Hammer,
    description: 'Build, integrate, test, and refine the solution with continuous collaboration.',
  },
  {
    index: '04',
    title: 'Deploy & Evolve',
    icon: Rocket,
    description: 'Launch, optimize, and continuously improve as the system meets reality.',
  },
];

export const APPROACH_PHASES = [
  {
    index: '01',
    title: 'Initial Consultation',
    description: 'A focused conversation to understand your context, goals, and constraints, and whether we are the right partner for the work.',
  },
  {
    index: '02',
    title: 'Requirement Discovery',
    description: 'We map the problem space: users, data, integrations, success criteria, and the edges that usually decide whether a project works.',
  },
  {
    index: '03',
    title: 'Feasibility Analysis',
    description: 'An honest assessment of what is achievable, what is risky, and what should be sequenced, grounded in current technical realities.',
  },
  {
    index: '04',
    title: 'Technical Architecture',
    description: 'We design the system: components, data flow, model choices, security boundaries, and the trade-offs behind each decision.',
  },
  {
    index: '05',
    title: 'Prototype & Validation',
    description: 'A thin, working slice of the system to validate assumptions early, before investing in full implementation.',
  },
  {
    index: '06',
    title: 'Development & Integration',
    description: 'We build in iterations, integrating with your existing systems and tools as we go rather than at the end.',
  },
  {
    index: '07',
    title: 'Testing & Quality Assurance',
    description: 'Automated tests, evaluation pipelines for AI components, and review against the success criteria defined up front.',
  },
  {
    index: '08',
    title: 'Deployment',
    description: 'A controlled launch with monitoring, rollback paths, and clear ownership of the production environment.',
  },
  {
    index: '09',
    title: 'Ongoing Support & Optimization',
    description: 'We stay engaged after launch: observing real usage, improving quality, and evolving the system as needs change.',
  },
];

export function exploreLink(label: string, path: string) {
  return (
    <button
      onClick={() => navigate(path)}
      className="touch-target group inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-accent"
    >
      {label}
      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </button>
  );
}
