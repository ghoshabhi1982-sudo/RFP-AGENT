from langgraph.graph import StateGraph, END
from state import RFPState
from agents import (
    planner_agent,
    parser_agent,
    requirement_extractor_agent,
    compliance_agent,
    solution_design_agent,
    pricing_agent,
    proposal_generator_agent,
    review_qa_agent,
)


def build_rfp_graph() -> StateGraph:
    graph = StateGraph(RFPState)

    graph.add_node("planner", planner_agent)
    graph.add_node("parser", parser_agent)
    graph.add_node("requirement_extractor", requirement_extractor_agent)
    graph.add_node("compliance", compliance_agent)
    graph.add_node("solution_design", solution_design_agent)
    graph.add_node("pricing", pricing_agent)
    graph.add_node("proposal_generator", proposal_generator_agent)
    graph.add_node("review_qa", review_qa_agent)

    graph.set_entry_point("planner")

    graph.add_edge("planner", "parser")
    graph.add_edge("parser", "requirement_extractor")
    graph.add_edge("requirement_extractor", "compliance")
    graph.add_edge("compliance", "solution_design")
    graph.add_edge("solution_design", "pricing")
    graph.add_edge("pricing", "proposal_generator")
    graph.add_edge("proposal_generator", "review_qa")

    def should_replan(state: RFPState) -> str:
        if not state.get("qa_passed", False):
            return END
        return END

    graph.add_conditional_edges("review_qa", should_replan)

    return graph.compile()


rfp_graph = build_rfp_graph()
