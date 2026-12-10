import Link from "next/link";
import { getWork } from "@/lib/content";
import { walkingOrder } from "@/lib/rooms";
import s from "./Materials.module.css";

/*
  The index of materials: every tool, grouped by what it is for, followed by the catalogue numbers of the works on
  show that use it, each linking to that work. Usage is read from each project's own stack, so the index cannot
  claim a tool the work does not. Tools with no number were used at work or before these projects, with nothing
  on show to point at.
*/

type Tool = { name: string; also?: string[] };

const groups: { name: string; tools: Tool[] }[] = [
  {
    name: "Languages",
    tools: [
      { name: "TypeScript" },
      { name: "Rust" },
      { name: "Python" },
      { name: "SQL" },
      { name: "JavaScript" },
      { name: "Go" },
      { name: "Java" },
      { name: "Solidity" },
    ],
  },
  {
    name: "Services",
    tools: [
      { name: "NestJS" },
      { name: "FastAPI" },
      { name: "Axum" },
      { name: "Tokio" },
      { name: "Spring Boot" },
      { name: "Server-sent events", also: ["SSE"] },
      { name: "JWT and OAuth", also: ["JWT", "Passport JWT", "Google OAuth"] },
    ],
  },
  {
    name: "Data and search",
    tools: [
      { name: "PostgreSQL", also: ["PostgreSQL 16", "PostgreSQL 17"] },
      { name: "pgvector" },
      { name: "MySQL" },
      { name: "Redis", also: ["Redis 7"] },
      { name: "SQLite" },
      { name: "MongoDB" },
      { name: "ClickHouse" },
      { name: "Elasticsearch" },
      { name: "Qdrant" },
      { name: "Tantivy" },
      { name: "DataFusion" },
      { name: "Lance" },
      { name: "SlateDB" },
      { name: "TypeORM" },
      { name: "Prisma" },
      { name: "sqlx" },
    ],
  },
  {
    name: "Queues and consensus",
    tools: [{ name: "BullMQ" }, { name: "Apache Kafka" }, { name: "Redpanda" }, { name: "openraft" }],
  },
  {
    name: "AI and ML",
    tools: [
      { name: "LlamaIndex", also: ["LlamaIndex Cloud"] },
      { name: "Gemini" },
      { name: "PyTorch" },
      { name: "Hugging Face Transformers", also: ["Transformers"] },
      { name: "Grad-CAM" },
      { name: "SHAP" },
      { name: "MCP" },
      { name: "Tree-sitter" },
    ],
  },
  {
    name: "Interfaces",
    tools: [
      { name: "React", also: ["React 19"] },
      { name: "Next.js" },
      { name: "React Native" },
      { name: "Expo" },
      { name: "Tauri", also: ["Tauri 2"] },
      { name: "Vite" },
      { name: "Zustand" },
      { name: "Streamlit" },
      { name: "Angular" },
      { name: "Design tokens" },
    ],
  },
  {
    name: "Cloud and operations",
    tools: [
      { name: "Docker", also: ["Docker Compose"] },
      { name: "Google Cloud", also: ["GCP", "GCS"] },
      { name: "AWS S3" },
      { name: "Cloudflare Workers" },
      { name: "Neon" },
      { name: "Vercel" },
      { name: "GitHub Actions" },
      { name: "Turborepo" },
      { name: "OpenTelemetry" },
    ],
  },
  {
    name: "Testing and method",
    tools: [
      { name: "Jest" },
      { name: "Testcontainers" },
      { name: "pytest" },
      { name: "Allure" },
      { name: "DVC" },
      { name: "Bootstrap intervals", also: ["Bootstrap CIs"] },
      { name: "Thompson sampling" },
      { name: "Replayable traces", also: ["JSONL traces", "TOML scenarios"] },
    ],
  },
  {
    name: "Libraries and APIs",
    tools: [
      { name: "Decimal.js" },
      { name: "GitHub API" },
      { name: "Twilio" },
      { name: "Hardhat" },
      { name: "Symphonia" },
      { name: "RustFFT" },
      { name: "PBRT-v4" },
    ],
  },
];

export function Materials() {
  const walk = walkingOrder(getWork());
  const usedBy = (t: Tool) => {
    const names = new Set([t.name, ...(t.also ?? [])].map((n) => n.toLowerCase()));
    return walk.filter(({ w }) => w.stack.some((x) => names.has(x.toLowerCase())));
  };
  const total = new Set(groups.flatMap((g) => g.tools.map((t) => t.name))).size;

  return (
    <div className={s.index}>
      <p className={s.key}>
        {total} tools. The numbers after a tool are the works on show built with it; each opens that work.
      </p>
      {groups.map((g) => (
        <div key={g.name} className={s.group}>
          <h3 className={s.groupName}>{g.name}</h3>
          <ul className={s.tools}>
            {g.tools.map((t) => {
              const works = usedBy(t);
              return (
                <li key={t.name} className={s.tool} data-used={works.length > 0 || undefined}>
                  <span className={s.name}>{t.name}</span>
                  {works.length > 0 && (
                    <span className={s.nos}>
                      {works.map(({ w, no }) => (
                        <Link key={w.slug} href={`/work/${w.slug}/`} className={s.no} aria-label={`${t.name} in ${w.short}, No. ${no}`}>
                          {no}
                        </Link>
                      ))}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
