from langchain_core.messages import HumanMessage
from state import RFPState

# T-shirt size → (min_days, max_days)
TSHIRT_EFFORT = {
    "XS": (0.5, 1),
    "S":  (1,   3),
    "M":  (3,   8),
    "L":  (8,  15),
    "XL": (15, 25),
    "XXL":(25, 40),
}

MOCK_TSHIRT_ESTIMATES = [
    # ── Foundation & Infrastructure ─────────────────────────────────────────
    {
        "id": 1, "epic": "Foundation & Infrastructure",
        "component": "Project Setup & Repository",
        "description": "Monorepo structure, CI/CD pipelines, coding standards, branch strategy",
        "tshirt_size": "S", "complexity": "Low", "phase": "Discovery",
        "category": "Infrastructure",
        "notes": "GitHub Actions + Docker Compose local dev setup",
    },
    {
        "id": 2, "epic": "Foundation & Infrastructure",
        "component": "Cloud Infrastructure (IaC)",
        "description": "Terraform / Pulumi scripts for VPC, ECS/K8s cluster, RDS, S3, load balancer",
        "tshirt_size": "L", "complexity": "High", "phase": "Discovery",
        "category": "Infrastructure",
        "notes": "Includes staging and production environment configs",
    },
    {
        "id": 3, "epic": "Foundation & Infrastructure",
        "component": "Containerisation & K8s",
        "description": "Dockerfiles, Helm charts, HPA / resource limits, namespace isolation",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Development",
        "category": "DevOps",
        "notes": "K8s manifests for all microservices",
    },
    {
        "id": 4, "epic": "Foundation & Infrastructure",
        "component": "Observability Stack",
        "description": "Centralised logging (ELK/Loki), metrics (Prometheus/Grafana), distributed tracing",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Development",
        "category": "DevOps",
        "notes": "Alert rules for SLA thresholds included",
    },
    # ── Security & Identity ──────────────────────────────────────────────────
    {
        "id": 5, "epic": "Security & Identity",
        "component": "User Authentication (JWT/OAuth2)",
        "description": "Login, registration, token refresh, password reset, MFA support",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Development",
        "category": "Security",
        "notes": "Supports SSO via SAML / OIDC in later phase",
    },
    {
        "id": 6, "epic": "Security & Identity",
        "component": "Role-Based Access Control (RBAC)",
        "description": "Roles, permissions matrix, resource-level guards, admin console",
        "tshirt_size": "L", "complexity": "High", "phase": "Development",
        "category": "Security",
        "notes": "Supports custom role definitions per tenant",
    },
    {
        "id": 7, "epic": "Security & Identity",
        "component": "Audit Logging",
        "description": "Immutable audit trail for all user actions, compliance export (CSV/PDF)",
        "tshirt_size": "S", "complexity": "Low", "phase": "Development",
        "category": "Security",
        "notes": "Retained for 7 years per compliance requirement",
    },
    # ── Core Platform API ────────────────────────────────────────────────────
    {
        "id": 8, "epic": "Core Platform API",
        "component": "Data Modelling & ORM",
        "description": "Entity design, migrations, seed scripts, indexing strategy",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Development",
        "category": "Backend",
        "notes": "PostgreSQL primary store; Redis for session/cache",
    },
    {
        "id": 9, "epic": "Core Platform API",
        "component": "REST API — Core Business Logic",
        "description": "CRUD endpoints for primary domain entities, validation, error handling",
        "tshirt_size": "XL", "complexity": "High", "phase": "Development",
        "category": "Backend",
        "notes": "OpenAPI / Swagger docs auto-generated",
    },
    {
        "id": 10, "epic": "Core Platform API",
        "component": "Real-Time Data Processing",
        "description": "Event-driven pipeline (Kafka/RabbitMQ), stream processors, state management",
        "tshirt_size": "XL", "complexity": "Very High", "phase": "Development",
        "category": "Backend",
        "notes": "Supports 100 K concurrent messages/sec target",
    },
    {
        "id": 11, "epic": "Core Platform API",
        "component": "File Upload & Storage Service",
        "description": "Multi-format upload (PDF, DOCX, CSV), virus scan, S3 lifecycle policies",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Development",
        "category": "Backend",
        "notes": "Max file size 200 MB; chunked upload for large files",
    },
    {
        "id": 12, "epic": "Core Platform API",
        "component": "Notification Service",
        "description": "Email (SES), SMS, in-app push notifications, template management",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Development",
        "category": "Backend",
        "notes": "Retry queue with exponential back-off",
    },
    # ── Multi-Tenancy ────────────────────────────────────────────────────────
    {
        "id": 13, "epic": "Multi-Tenancy",
        "component": "Tenant Provisioning & Isolation",
        "description": "Tenant onboarding flow, schema-per-tenant DB isolation, config overrides",
        "tshirt_size": "XL", "complexity": "Very High", "phase": "Development",
        "category": "Backend",
        "notes": "Row-level security fallback if schema isolation not feasible",
    },
    {
        "id": 14, "epic": "Multi-Tenancy",
        "component": "Tenant Admin Portal",
        "description": "Self-service portal for tenant admins: users, billing, usage dashboard",
        "tshirt_size": "L", "complexity": "High", "phase": "Development",
        "category": "Frontend",
        "notes": "White-label branding support per tenant",
    },
    # ── Integration Layer ────────────────────────────────────────────────────
    {
        "id": 15, "epic": "Integration Layer",
        "component": "Enterprise System Connectors",
        "description": "Pre-built connectors for SAP, Salesforce, ServiceNow via REST/SOAP adapters",
        "tshirt_size": "XXL", "complexity": "Very High", "phase": "Development",
        "category": "Integration",
        "notes": "Each connector estimated separately in L2 breakdown",
    },
    {
        "id": 16, "epic": "Integration Layer",
        "component": "Webhook & Event Bus",
        "description": "Outbound webhooks, event schema registry, replay capability",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Development",
        "category": "Integration",
        "notes": "Supports HMAC signature verification",
    },
    {
        "id": 17, "epic": "Integration Layer",
        "component": "API Gateway & Rate Limiting",
        "description": "Kong / AWS API GW config, rate limiting policies, IP allowlist",
        "tshirt_size": "S", "complexity": "Low", "phase": "Development",
        "category": "Infrastructure",
        "notes": "Per-tenant rate limit profiles",
    },
    # ── Frontend Application ─────────────────────────────────────────────────
    {
        "id": 18, "epic": "Frontend Application",
        "component": "Design System & Component Library",
        "description": "Reusable UI components (forms, tables, modals), theme tokens, Storybook docs",
        "tshirt_size": "L", "complexity": "High", "phase": "Development",
        "category": "Frontend",
        "notes": "WCAG 2.1 AA accessibility compliance required",
    },
    {
        "id": 19, "epic": "Frontend Application",
        "component": "Core Application Shell",
        "description": "Routing, layout, auth guards, global state (Redux), lazy loading",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Development",
        "category": "Frontend",
        "notes": "Supports PWA offline mode",
    },
    {
        "id": 20, "epic": "Frontend Application",
        "component": "Primary Feature Screens",
        "description": "All main user-facing screens derived from functional requirements",
        "tshirt_size": "XL", "complexity": "High", "phase": "Development",
        "category": "Frontend",
        "notes": "Mobile-responsive; estimated ~15 distinct views",
    },
    # ── Reporting & Analytics ────────────────────────────────────────────────
    {
        "id": 21, "epic": "Reporting & Analytics",
        "component": "Operational Dashboards",
        "description": "Real-time KPI widgets, chart library integration (Recharts/ECharts)",
        "tshirt_size": "L", "complexity": "High", "phase": "Development",
        "category": "Analytics",
        "notes": "Configurable date ranges and drill-down",
    },
    {
        "id": 22, "epic": "Reporting & Analytics",
        "component": "Scheduled & Ad-hoc Reports",
        "description": "Report builder, PDF/XLSX export, scheduled email delivery",
        "tshirt_size": "L", "complexity": "High", "phase": "Development",
        "category": "Analytics",
        "notes": "Cron-based scheduler with retry logic",
    },
    {
        "id": 23, "epic": "Reporting & Analytics",
        "component": "Data Warehouse / ETL",
        "description": "Nightly ETL jobs, star-schema DWH, BI tool connector (Tableau / Power BI)",
        "tshirt_size": "XL", "complexity": "Very High", "phase": "Development",
        "category": "Analytics",
        "notes": "Incremental loads after initial full load",
    },
    # ── Quality & Testing ────────────────────────────────────────────────────
    {
        "id": 24, "epic": "Quality & Testing",
        "component": "Unit & Integration Test Suite",
        "description": "80 % code coverage target, mocks, test data factories",
        "tshirt_size": "L", "complexity": "Medium", "phase": "Testing",
        "category": "QA",
        "notes": "Jest (frontend) + pytest (backend); run in CI",
    },
    {
        "id": 25, "epic": "Quality & Testing",
        "component": "End-to-End Test Automation",
        "description": "Playwright E2E scripts for critical user journeys, visual regression",
        "tshirt_size": "L", "complexity": "High", "phase": "Testing",
        "category": "QA",
        "notes": "Runs nightly against staging environment",
    },
    {
        "id": 26, "epic": "Quality & Testing",
        "component": "Performance & Load Testing",
        "description": "k6 / JMeter scripts, 100 K user concurrency validation, bottleneck report",
        "tshirt_size": "M", "complexity": "High", "phase": "Testing",
        "category": "QA",
        "notes": "SLA: p95 < 500 ms under peak load",
    },
    {
        "id": 27, "epic": "Quality & Testing",
        "component": "Security Penetration Testing",
        "description": "OWASP Top-10 scan, DAST with OWASP ZAP, third-party pen-test coordination",
        "tshirt_size": "M", "complexity": "High", "phase": "Testing",
        "category": "QA",
        "notes": "External pen-test cost quoted separately",
    },
    # ── Deployment & Go-Live ─────────────────────────────────────────────────
    {
        "id": 28, "epic": "Deployment & Go-Live",
        "component": "UAT Support & Bug Fixing",
        "description": "Client UAT facilitation, defect triage, priority fixes",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Deployment",
        "category": "Delivery",
        "notes": "2-week UAT window assumed",
    },
    {
        "id": 29, "epic": "Deployment & Go-Live",
        "component": "Data Migration",
        "description": "Legacy data extraction, cleansing, transformation, load & validation",
        "tshirt_size": "L", "complexity": "High", "phase": "Deployment",
        "category": "Delivery",
        "notes": "Migration scripts idempotent; dry-run before cutover",
    },
    {
        "id": 30, "epic": "Deployment & Go-Live",
        "component": "Training & Knowledge Transfer",
        "description": "Admin and end-user training sessions, video recordings, user manuals",
        "tshirt_size": "M", "complexity": "Low", "phase": "Deployment",
        "category": "Delivery",
        "notes": "4-week onsite training as per commercial requirements",
    },
    {
        "id": 31, "epic": "Deployment & Go-Live",
        "component": "Hypercare & Post-Launch Support",
        "description": "30-day hypercare, on-call rota, incident response playbooks",
        "tshirt_size": "M", "complexity": "Medium", "phase": "Deployment",
        "category": "Delivery",
        "notes": "Transitions to BAU 24/7 support after hypercare",
    },
    {
        "id": 32, "epic": "Deployment & Go-Live",
        "component": "Documentation & Runbooks",
        "description": "Architecture docs, API reference, operational runbooks, DR procedures",
        "tshirt_size": "S", "complexity": "Low", "phase": "Deployment",
        "category": "Delivery",
        "notes": "Delivered in Confluence / GitBook",
    },
]

# Enrich each item with numeric effort derived from T-shirt size
for item in MOCK_TSHIRT_ESTIMATES:
    size = item["tshirt_size"]
    item["min_days"], item["max_days"] = TSHIRT_EFFORT[size]


def pricing_agent(state: RFPState) -> dict:
    mock_effort = {
        "discovery_weeks": 2,
        "development_weeks": 14,
        "testing_weeks": 3,
        "deployment_weeks": 1,
        "total_weeks": 20,
    }

    mock_costs = {
        "project_management": 35000,
        "solution_architecture": 40000,
        "development_backend": 95000,
        "development_frontend": 60000,
        "qa_testing": 25000,
        "deployment_devops": 20000,
        "training_documentation": 15000,
        "contingency_10pct": 39000,
    }

    total = sum(mock_costs.values())

    return {
        "effort_estimate": mock_effort,
        "cost_breakdown": mock_costs,
        "total_price": float(total),
        "pricing_notes": (
            "Fixed-price delivery model with monthly milestones. "
            "Includes 12 months of 24/7 support post-launch. "
            "Travel and accommodation reimbursed at cost."
        ),
        "tshirt_estimates": MOCK_TSHIRT_ESTIMATES,
        "current_step": "proposal_generated",
        "messages": [HumanMessage(content=f"Pricing estimated: ${total:,.0f} | {len(MOCK_TSHIRT_ESTIMATES)} components sized")],
    }
