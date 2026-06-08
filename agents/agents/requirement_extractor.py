import json
from langchain_core.messages import HumanMessage
from state import RFPState


def requirement_extractor_agent(state: RFPState) -> dict:
    # Mock implementation - no API key needed
    mock_functional = [
        "The system shall support user authentication and role-based access control",
        "The system shall provide real-time data processing capabilities",
        "The system shall generate automated reports and dashboards",
        "The system shall support integration with existing enterprise systems",
        "The system shall maintain audit logs for all transactions",
        "The system shall support multi-tenancy architecture",
        "The system shall provide API-first design for integrations",
        "The system shall scale to support 100K concurrent users"
    ]
    
    mock_technical = [
        "Must use cloud-native architecture (AWS/Azure/GCP)",
        "Microservices design with containerization (Docker/Kubernetes)",
        "Database: PostgreSQL or MongoDB for data persistence",
        "REST API with OpenAPI/Swagger documentation",
        "Message queuing system (RabbitMQ/Kafka) for async operations",
        "Monitoring and logging (ELK stack or equivalent)",
        "CI/CD pipeline with automated testing",
        "99.9% uptime SLA requirement"
    ]
    
    mock_commercial = [
        "Fixed-price project delivery model",
        "12-month warranty period included",
        "24/7 technical support for first 12 months",
        "Onsite training required (4 weeks)",
        "90-day warranty for defect fixes",
        "Knowledge transfer to internal team required",
        "Proposal must include 3 reference customers",
        "Contract duration: 12 months with 3-year support option"
    ]

    total = len(mock_functional) + len(mock_technical) + len(mock_commercial)

    return {
        "functional_requirements": mock_functional,
        "technical_requirements": mock_technical,
        "commercial_requirements": mock_commercial,
        "current_step": "compliance_checked",
        "messages": [HumanMessage(content=f"Requirements extracted: {total} total requirements.")],
    }
