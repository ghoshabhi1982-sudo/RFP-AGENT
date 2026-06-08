import json
from langchain_core.messages import HumanMessage
from state import RFPState


def parser_agent(state: RFPState) -> dict:
    # Mock implementation - no API key needed
    rfp_text = state.get("rfp_text", "")
    
    mock_parsed = {
        "background": "This RFP outlines requirements for a comprehensive software solution including infrastructure, application development, and integration services across multiple business units.",
        "scope": "Scope includes full lifecycle development from requirements analysis through deployment and post-launch support. Project encompasses system design, development, QA testing, deployment automation, and documentation.",
        "deliverables": "1. Solution design documentation 2. Source code repository 3. Test automation suite 4. Deployment pipeline and infrastructure-as-code 5. User documentation 6. Training materials 7. 24x7 support for 12 months post-launch",
        "evaluation_criteria": "Technical capability (30%), Cost-effectiveness (25%), Vendor stability (20%), Schedule (15%), References (10%)"
    }
    
    mock_tables = [{
        "name": "Key Dates",
        "headers": ["Milestone", "Date"],
        "rows": [["RFP Release", "2024-06-01"], ["Proposal Due", "2024-07-15"], ["Selection", "2024-08-15"], ["Start Date", "2024-09-01"]]
    }]

    return {
        "parsed_sections": mock_parsed,
        "tables": mock_tables,
        "key_dates": ["2024-07-15", "2024-08-15", "2024-09-01"],
        "current_step": "requirements_extracted",
        "messages": [HumanMessage(content=f"Parser completed. Extracted {len(mock_parsed)} sections.")],
    }
