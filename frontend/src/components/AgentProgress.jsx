const STEPS = [
  { key: 'planning', label: 'Planner Agent', desc: 'Understanding goals & creating plan' },
  { key: 'parsed', label: 'RFP Parser', desc: 'Extracting text, tables & sections' },
  { key: 'requirements_extracted', label: 'Requirements Extractor', desc: 'Identifying functional & technical requirements' },
  { key: 'compliance_checked', label: 'Compliance Agent', desc: 'Checking policies & standards' },
  { key: 'solution_designed', label: 'Solution Design Agent', desc: 'Proposing architecture & methodology' },
  { key: 'pricing_estimated', label: 'Pricing Agent', desc: 'Estimating effort & costs' },
  { key: 'proposal_generated', label: 'Proposal Generator', desc: 'Drafting proposal document' },
  { key: 'reviewed', label: 'Review & QA Agent', desc: 'Validating quality & confidence' },
];

const stepOrder = STEPS.map((s) => s.key);

export default function AgentProgress({ currentStep, status }) {
  const currentIdx = stepOrder.indexOf(currentStep);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Agent Pipeline</h3>
      <div className="space-y-3">
        {STEPS.map((step, idx) => {
          const done = currentIdx > idx || status === 'complete';
          const active = currentIdx === idx && status === 'running';
          return (
            <div key={step.key} className="flex items-start gap-3">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5 ${
                done ? 'bg-green-500 text-white' : active ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                {done ? '✓' : active ? <span className="animate-spin">⟳</span> : idx + 1}
              </div>
              <div>
                <p className={`text-sm font-medium ${active ? 'text-indigo-700' : done ? 'text-gray-800' : 'text-gray-400'}`}>
                  {step.label}
                </p>
                <p className="text-xs text-gray-400">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
      {status === 'complete' && (
        <div className="mt-4 p-3 bg-green-50 rounded-lg text-green-700 text-sm font-medium text-center">
          All agents completed successfully
        </div>
      )}
      {status === 'error' && (
        <div className="mt-4 p-3 bg-red-50 rounded-lg text-red-700 text-sm font-medium text-center">
          Agent pipeline encountered an error
        </div>
      )}
    </div>
  );
}
