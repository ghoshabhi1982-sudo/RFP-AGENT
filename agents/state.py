from typing import Annotated, Any
from typing_extensions import TypedDict
from langgraph.graph.message import add_messages


class RFPState(TypedDict):
    rfp_id: str
    rfp_text: str
    rfp_filename: str

    # Planner
    plan: str
    plan_steps: list[str]

    # Parser
    parsed_sections: dict[str, Any]
    tables: list[dict]
    key_dates: list[str]

    # Requirements
    functional_requirements: list[str]
    technical_requirements: list[str]
    commercial_requirements: list[str]

    # Compliance
    compliance_checklist: list[dict]
    compliance_score: float
    compliance_notes: str

    # Solution Design
    solution_approach: str
    architecture: str
    methodology: str
    differentiators: list[str]

    # Pricing
    effort_estimate: dict[str, Any]
    cost_breakdown: dict[str, Any]
    total_price: float
    pricing_notes: str
    tshirt_estimates: list[dict]

    # Proposal
    proposal_draft: str
    executive_summary: str
    sections: dict[str, str]

    # Review & QA
    review_findings: list[str]
    confidence_score: float
    final_proposal: str
    qa_passed: bool

    # Metadata
    messages: Annotated[list, add_messages]
    current_step: str
    errors: list[str]
