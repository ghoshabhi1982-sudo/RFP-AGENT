from langchain_core.messages import HumanMessage
from state import RFPState


def planner_agent(state: RFPState) -> dict:
    # Mock implementation - no API key needed
    mock_plan = """This RFP requires a comprehensive solution involving multiple technical and organizational components. 
Our response strategy focuses on understanding the core business requirements, aligning our proven methodologies, 
and delivering a competitive, compliant proposal that addresses all evaluation criteria."""
    
    mock_steps = [
        "Conduct detailed RFP requirements analysis and gap assessment",
        "Develop solution architecture and technical approach",
        "Extract and categorize functional and technical requirements",
        "Perform compliance and risk assessment",
        "Create detailed resource plan and effort estimation",
        "Generate competitive proposal with pricing",
        "Execute QA review and quality assurance"
    ]

    return {
        "plan": mock_plan,
        "steps": mock_steps,
        "current_step": "parsing",
        "messages": [HumanMessage(content=f"Planner identified {len(mock_steps)} key steps.")],
    }
