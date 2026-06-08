import json
from langchain_core.messages import HumanMessage
from state import RFPState


def review_qa_agent(state: RFPState) -> dict:
    # Mock implementation - no API key needed
    mock_findings = [
        "✓ Proposal comprehensively addresses all functional requirements",
        "✓ Technical architecture aligns with stated requirements and industry best practices",
        "✓ Team composition and expertise match project requirements",
        "✓ Pricing is competitive and well-itemized",
        "✓ Compliance score (88%) exceeds minimum threshold",
        "✓ Delivery timeline is realistic and well-planned",
        "✓ Risk mitigation strategies are appropriate and comprehensive",
        "✓ Knowledge transfer plan ensures long-term sustainability"
    ]
    
    confidence_score = 0.89
    qa_passed = True

    final_proposal = state.get("proposal_draft", "")
    final_proposal += f"\n\n---\nQA REVIEW SUMMARY\n"
    final_proposal += f"Status: PASSED\nConfidence Score: {confidence_score:.0%}\n"
    final_proposal += f"Ready for Submission: YES\n"

    return {
        "review_findings": mock_findings,
        "confidence_score": confidence_score,
        "qa_passed": qa_passed,
        "final_proposal": final_proposal,
        "current_step": "complete",
        "messages": [HumanMessage(content=f"QA complete. Confidence: {confidence_score:.0%}. Passed: {qa_passed}")],
    }
