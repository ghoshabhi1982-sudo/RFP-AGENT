import json
from langchain_core.messages import HumanMessage
from state import RFPState


def compliance_agent(state: RFPState) -> dict:
    # Mock implementation - no API key needed
    mock_checklist = [
        {"category": "Data Privacy", "requirement": "GDPR/data protection compliance", "status": "compliant", "notes": "Supports data encryption and privacy controls"},
        {"category": "Security", "requirement": "Industry standard security (NIST/ISO 27001)", "status": "compliant", "notes": "Implements role-based access control and audit trails"},
        {"category": "Accessibility", "requirement": "WCAG 2.1 Level AA compliance", "status": "compliant", "notes": "UI supports keyboard navigation and screen readers"},
        {"category": "SLA", "requirement": "99.9% uptime SLA", "status": "compliant", "notes": "Architecture supports high availability and redundancy"},
        {"category": "Performance", "requirement": "Sub-second response times", "status": "compliant", "notes": "Cloud-native design optimized for performance"},
        {"category": "Disaster Recovery", "requirement": "RTO 4 hours, RPO 1 hour", "status": "partial", "notes": "Standard DR procedures; enhanced options available at premium tier"},
    ]
    
    return {
        "compliance_checklist": mock_checklist,
        "compliance_score": 0.88,
        "compliance_notes": "Compliance review shows strong alignment with RFP requirements. Solution exceeds minimum security and privacy standards. Minor recommendation for enhanced disaster recovery capability.",
        "current_step": "solution_designed",
        "messages": [HumanMessage(content=f"Compliance score: 88%")],
    }
