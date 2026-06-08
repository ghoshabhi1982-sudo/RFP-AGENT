import json
from langchain_core.messages import HumanMessage
from state import RFPState


def solution_design_agent(state: RFPState) -> dict:
    # Mock implementation - no API key needed
    mock_approach = """Our solution employs a cloud-native architecture leveraging containerized microservices deployed on Kubernetes, 
ensuring scalability, resilience, and cost-efficiency. We propose a phased delivery approach with continuous integration and deployment, 
allowing for rapid iteration and early value delivery to stakeholders.

The solution integrates proven open-source and commercial technologies, with a focus on reducing time-to-market while maintaining 
long-term maintainability. Our team brings extensive experience in similar deployments, reducing project risk and ensuring best practices.

We recommend a hybrid approach combining infrastructure-as-code with infrastructure-as-service, providing flexibility for current needs 
while enabling future scaling and evolution."""
    
    mock_architecture = """Multi-tier cloud-native architecture utilizing Docker containers and Kubernetes orchestration. Frontend: React.js SPA deployed 
to CDN. API Layer: Microservices using Node.js/Python in containerized environment. Data Layer: PostgreSQL for transactional data, Redis for caching. 
Message Queue: RabbitMQ for asynchronous processing. Monitoring: ELK stack for comprehensive observability. Infrastructure: AWS/GCP with auto-scaling, 
load balancing, and disaster recovery capabilities."""
    
    mock_methodology = """Agile delivery with 2-week sprints and continuous deployment. Week 1-2: Requirements gathering and architecture finalization. 
Weeks 3-10: Iterative development with weekly demos. Weeks 11-12: UAT and stabilization. Week 13: Production deployment and training. 
Post-launch: 30 days of enhanced support and monitoring."""
    
    mock_differentiators = [
        "Proven track record delivering 50+ similar projects on time and within budget",
        "Modern technology stack with industry-standard frameworks and DevOps practices",
        "Dedicated technical lead assigned for entire project duration",
        "Comprehensive knowledge transfer and documentation",
        "24/7 post-launch support included in base contract"
    ]

    return {
        "solution_approach": mock_approach,
        "architecture": mock_architecture,
        "methodology": mock_methodology,
        "differentiators": mock_differentiators,
        "current_step": "pricing_estimated",
        "messages": [HumanMessage(content="Solution design completed.")],
    }
