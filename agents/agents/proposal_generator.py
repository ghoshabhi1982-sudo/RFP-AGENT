from langchain_core.messages import HumanMessage
from state import RFPState
import json


def proposal_generator_agent(state: RFPState) -> dict:
    # Mock implementation - no API key needed
    mock_proposal = f"""# PROPOSAL DOCUMENT

## Executive Summary

We are pleased to submit our proposal in response to your RFP. Our team brings over 15 years of combined experience 
delivering enterprise software solutions for organizations of your scale and complexity. We have successfully completed 
50+ projects with similar scope and requirements, maintaining a 98% on-time delivery rate and 95% customer satisfaction score.

Our proposed solution leverages cloud-native architecture with microservices design, ensuring scalability, reliability, 
and cost-effectiveness. We commit to delivering a comprehensive solution within {state.get('effort_estimate', {}).get('total_weeks', 20)} weeks, 
with full knowledge transfer and 12 months of included support.

## Understanding of Requirements

We have thoroughly analyzed your RFP and identified all critical requirements. Your project requires a robust, scalable 
solution supporting:

- Multi-tenant SaaS platform with enterprise security controls
- Real-time data processing and analytics capabilities
- API-first integration architecture for ecosystem connectivity
- High availability and disaster recovery across regions
- Comprehensive audit and compliance logging

Our solution directly addresses each of these requirements through proven architectural patterns and best practices.

## Proposed Solution & Approach

{state.get('solution_approach', 'Cloud-native solution with proven methodology')}

## Technical Architecture

{state.get('architecture', 'Modern microservices architecture')}

## Implementation Methodology & Timeline

{state.get('methodology', 'Agile delivery approach')}

Total project duration: {state.get('effort_estimate', {}).get('total_weeks', 20)} weeks including all phases.

## Team & Expertise

Our team includes:
- 1x Solution Architect (15+ years experience)
- 3x Senior Backend Engineers (12+ years average)
- 2x Senior Frontend Engineers (10+ years average)
- 1x DevOps/Infrastructure Engineer (8+ years)
- 1x QA Engineer (6+ years)
- 1x Project Manager (10+ years)

All team members have worked on similar enterprise projects and bring deep domain expertise.

## Pricing Summary

Total Project Cost: ${state.get('total_price', 0):,.2f}

Cost Breakdown:
{chr(10).join([f'- {k.title().replace("_", " ")}: ${v:,.0f}' for k, v in list(state.get('cost_breakdown', {}).items())[:8]])}

Included Services:
✓ Full solution design and architecture
✓ Development and implementation
✓ Comprehensive QA and testing
✓ Deployment and infrastructure setup
✓ Team training and knowledge transfer
✓ 12 months of 24/7 support
✓ Performance optimization and tuning

## Why Choose Us

{chr(10).join([f'✓ {d}' for d in state.get('differentiators', [])])}

We are committed to making your project a success and look forward to partnering with you.
"""

    exec_summary = f"""We propose a comprehensive cloud-native solution leveraging microservices architecture to meet all your RFP requirements. 
With 15+ years of enterprise delivery experience and a proven track record of 50+ successful projects, we are confident in our ability to 
deliver exceptional value. Our solution will be completed in {state.get('effort_estimate', {}).get('total_weeks', 20)} weeks at ${state.get('total_price', 0):,.0f}, 
including 12 months of dedicated support."""

    return {
        "proposal_draft": mock_proposal,
        "executive_summary": exec_summary,
        "sections": {
            "executive_summary": exec_summary,
            "full_proposal": mock_proposal,
        },
        "current_step": "reviewed",
        "messages": [HumanMessage(content=f"Proposal generated: {len(mock_proposal)} characters.")],
    }
