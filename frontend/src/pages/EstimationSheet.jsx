import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { proposalAPI, rfpAPI } from '../api';

// ── T-shirt size config ──────────────────────────────────────────────────────
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const SIZE_META = {
  XS:  { label: 'XS',  days: '0.5–1d',  bg: 'bg-slate-100',   text: 'text-slate-700',  dot: 'bg-slate-400' },
  S:   { label: 'S',   days: '1–3d',    bg: 'bg-green-100',   text: 'text-green-700',  dot: 'bg-green-500' },
  M:   { label: 'M',   days: '3–8d',    bg: 'bg-blue-100',    text: 'text-blue-700',   dot: 'bg-blue-500' },
  L:   { label: 'L',   days: '8–15d',   bg: 'bg-yellow-100',  text: 'text-yellow-700', dot: 'bg-yellow-500' },
  XL:  { label: 'XL',  days: '15–25d',  bg: 'bg-orange-100',  text: 'text-orange-700', dot: 'bg-orange-500' },
  XXL: { label: 'XXL', days: '25–40d',  bg: 'bg-red-100',     text: 'text-red-700',    dot: 'bg-red-500' },
};

const COMPLEXITY_COLOR = {
  Low:       'text-green-600',
  Medium:    'text-blue-600',
  High:      'text-orange-600',
  'Very High':'text-red-600',
};

const PHASE_COLOR = {
  Discovery:   'bg-purple-100 text-purple-700',
  Development: 'bg-blue-100 text-blue-700',
  Testing:     'bg-yellow-100 text-yellow-700',
  Deployment:  'bg-green-100 text-green-700',
};

// ── Excel export ─────────────────────────────────────────────────────────────
function buildExcel(estimates, rfpName) {
  const wb = XLSX.utils.book_new();

  // ── Sheet 1: Detailed breakdown ──
  const detailRows = [
    ['#', 'Epic', 'Component', 'Description', 'T-Shirt', 'Min Days', 'Max Days', 'Complexity', 'Phase', 'Category', 'Notes / Assumptions'],
  ];
  estimates.forEach((r) =>
    detailRows.push([
      r.id, r.epic, r.component, r.description,
      r.tshirt_size, r.min_days, r.max_days,
      r.complexity, r.phase, r.category, r.notes,
    ])
  );
  const ws1 = XLSX.utils.aoa_to_sheet(detailRows);

  // Column widths
  ws1['!cols'] = [
    { wch: 4 }, { wch: 32 }, { wch: 34 }, { wch: 52 },
    { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 12 },
    { wch: 13 }, { wch: 14 }, { wch: 50 },
  ];

  // Freeze header row
  ws1['!freeze'] = { xSplit: 0, ySplit: 1 };

  XLSX.utils.book_append_sheet(wb, ws1, 'L1 Estimation');

  // ── Sheet 2: Summary by T-shirt size ──
  const totals = SIZE_ORDER.map((size) => {
    const rows = estimates.filter((r) => r.tshirt_size === size);
    const minTotal = rows.reduce((s, r) => s + r.min_days, 0);
    const maxTotal = rows.reduce((s, r) => s + r.max_days, 0);
    return [size, SIZE_META[size].days, rows.length, minTotal.toFixed(1), maxTotal.toFixed(1)];
  });

  const allMin = estimates.reduce((s, r) => s + r.min_days, 0);
  const allMax = estimates.reduce((s, r) => s + r.max_days, 0);

  const summaryRows = [
    [`L1 Estimation Summary — ${rfpName || 'RFP'}`],
    [],
    ['T-Shirt Size', 'Effort Range', '# Components', 'Min Days', 'Max Days'],
    ...totals,
    [],
    ['TOTAL', '', estimates.length, allMin.toFixed(1), allMax.toFixed(1)],
  ];

  const ws2 = XLSX.utils.aoa_to_sheet(summaryRows);
  ws2['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Summary');

  // ── Sheet 3: Breakdown by phase ──
  const phases = [...new Set(estimates.map((r) => r.phase))];
  const phaseRows = [['Phase', 'Epic', 'Component', 'T-Shirt', 'Min Days', 'Max Days', 'Complexity']];
  phases.forEach((phase) => {
    estimates.filter((r) => r.phase === phase).forEach((r) =>
      phaseRows.push([phase, r.epic, r.component, r.tshirt_size, r.min_days, r.max_days, r.complexity])
    );
    phaseRows.push([]);
  });
  const ws3 = XLSX.utils.aoa_to_sheet(phaseRows);
  ws3['!cols'] = [{ wch: 14 }, { wch: 30 }, { wch: 34 }, { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws3, 'By Phase');

  return wb;
}

function downloadExcel(estimates, rfpName) {
  const wb = buildExcel(estimates, rfpName);
  const filename = `L1_Estimation_${(rfpName || 'RFP').replace(/\s+/g, '_')}.xlsx`;
  XLSX.writeFile(wb, filename);
}

// ── Summary cards ─────────────────────────────────────────────────────────────
function SummaryCard({ size, count, minDays, maxDays }) {
  const m = SIZE_META[size];
  if (!count) return null;
  return (
    <div className={`rounded-xl border p-4 flex flex-col gap-1 ${m.bg}`}>
      <div className="flex items-center gap-2">
        <span className={`w-3 h-3 rounded-full ${m.dot}`} />
        <span className={`text-lg font-bold ${m.text}`}>{m.label}</span>
        <span className={`text-xs ml-auto font-medium ${m.text}`}>{m.days}</span>
      </div>
      <p className={`text-2xl font-extrabold ${m.text}`}>{count}</p>
      <p className={`text-xs ${m.text}`}>components</p>
      <p className={`text-xs ${m.text} opacity-70`}>{minDays.toFixed(0)}–{maxDays.toFixed(0)} days</p>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function EstimationSheet() {
  const [searchParams] = useSearchParams();
  const rfpId = searchParams.get('rfp');

  const [rfps, setRfps] = useState([]);
  const [selected, setSelected] = useState(rfpId || '');
  const [estimates, setEstimates] = useState([]);
  const [rfpName, setRfpName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sizeFilter, setSizeFilter] = useState('ALL');
  const [epicFilter, setEpicFilter] = useState('ALL');

  useEffect(() => {
    rfpAPI.list().then((r) => setRfps(r.data.filter((r) => r.status === 'complete'))).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selected) { setEstimates([]); return; }
    setLoading(true);
    setError(null);
    const name = rfps.find((r) => r.id === selected)?.original_name || 'RFP';
    setRfpName(name);
    proposalAPI.getEstimation(selected)
      .then((r) => setEstimates(r.data.tshirt_estimates || []))
      .catch(() => setError('Could not load estimation data. Make sure the RFP has been processed.'))
      .finally(() => setLoading(false));
  }, [selected, rfps]);

  const epics = useMemo(() => ['ALL', ...new Set(estimates.map((r) => r.epic))], [estimates]);

  const filtered = useMemo(() =>
    estimates.filter((r) =>
      (sizeFilter === 'ALL' || r.tshirt_size === sizeFilter) &&
      (epicFilter === 'ALL' || r.epic === epicFilter)
    ),
    [estimates, sizeFilter, epicFilter]
  );

  // Summary stats
  const sizeCounts = useMemo(() =>
    SIZE_ORDER.map((size) => {
      const rows = estimates.filter((r) => r.tshirt_size === size);
      return {
        size,
        count: rows.length,
        minDays: rows.reduce((s, r) => s + r.min_days, 0),
        maxDays: rows.reduce((s, r) => s + r.max_days, 0),
      };
    }),
    [estimates]
  );

  const totalMin = estimates.reduce((s, r) => s + r.min_days, 0);
  const totalMax = estimates.reduce((s, r) => s + r.max_days, 0);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Estimation Sheet</h2>
          <p className="text-gray-500 text-sm mt-1">T-shirt size L1 estimation by application component</p>
        </div>
        {estimates.length > 0 && (
          <button
            onClick={() => downloadExcel(estimates, rfpName)}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-sm"
          >
            <span>⬇</span> Download Excel
          </button>
        )}
      </div>

      {/* RFP selector */}
      <div className="mb-6">
        <select
          value={selected}
          onChange={(e) => { setSelected(e.target.value); setSizeFilter('ALL'); setEpicFilter('ALL'); }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full max-w-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">Select an RFP...</option>
          {rfps.map((r) => <option key={r.id} value={r.id}>{r.original_name}</option>)}
        </select>
      </div>

      {loading && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3 animate-spin inline-block">⟳</div>
          <p>Generating estimation sheet…</p>
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-5 py-4 rounded-xl">{error}</div>
      )}

      {!loading && estimates.length > 0 && (
        <>
          {/* Totals banner */}
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-6 py-4 mb-6 flex flex-wrap gap-6 items-center">
            <div>
              <p className="text-xs text-indigo-500 font-medium uppercase tracking-wide">Total Components</p>
              <p className="text-3xl font-extrabold text-indigo-900">{estimates.length}</p>
            </div>
            <div>
              <p className="text-xs text-indigo-500 font-medium uppercase tracking-wide">Total Effort Range</p>
              <p className="text-3xl font-extrabold text-indigo-900">{totalMin.toFixed(0)}–{totalMax.toFixed(0)} <span className="text-lg font-semibold">days</span></p>
            </div>
            <div>
              <p className="text-xs text-indigo-500 font-medium uppercase tracking-wide">Calendar Weeks (~5d/wk)</p>
              <p className="text-3xl font-extrabold text-indigo-900">{(totalMin / 5).toFixed(0)}–{(totalMax / 5).toFixed(0)} <span className="text-lg font-semibold">wks</span></p>
            </div>
            <div className="ml-auto text-xs text-indigo-400 italic">L1 indicative estimates for planning purposes only</div>
          </div>

          {/* T-shirt size summary cards */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
            {sizeCounts.map(({ size, count, minDays, maxDays }) => (
              <button
                key={size}
                onClick={() => setSizeFilter(sizeFilter === size ? 'ALL' : size)}
                className={`text-left rounded-xl transition-all ${sizeFilter === size ? 'ring-2 ring-indigo-500 scale-105' : 'hover:scale-102'}`}
              >
                <SummaryCard size={size} count={count} minDays={minDays} maxDays={maxDays} />
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-4 items-center">
            <div className="flex gap-1 items-center">
              <span className="text-xs text-gray-500 mr-1">Size:</span>
              {['ALL', ...SIZE_ORDER].map((s) => (
                <button
                  key={s}
                  onClick={() => setSizeFilter(s)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    sizeFilter === s
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex gap-1 items-center">
              <span className="text-xs text-gray-500 mr-1">Epic:</span>
              <select
                value={epicFilter}
                onChange={(e) => setEpicFilter(e.target.value)}
                className="border border-gray-200 rounded-md px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {epics.map((e) => <option key={e} value={e}>{e === 'ALL' ? 'All Epics' : e}</option>)}
              </select>
            </div>
            {(sizeFilter !== 'ALL' || epicFilter !== 'ALL') && (
              <button
                onClick={() => { setSizeFilter('ALL'); setEpicFilter('ALL'); }}
                className="text-xs text-indigo-500 hover:text-indigo-700 underline"
              >
                Clear filters
              </button>
            )}
            <span className="ml-auto text-xs text-gray-400">{filtered.length} of {estimates.length} components</span>
          </div>

          {/* Estimation table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-left">
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 w-8">#</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 min-w-[160px]">Epic</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 min-w-[200px]">Component</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 min-w-[280px]">Description</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 text-center w-20">Size</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 text-center w-20">Min d</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 text-center w-20">Max d</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 w-24">Complexity</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 w-28">Phase</th>
                    <th className="px-3 py-3 text-xs font-semibold text-gray-500 min-w-[220px]">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, idx) => {
                    const m = SIZE_META[row.tshirt_size];
                    return (
                      <tr
                        key={row.id}
                        className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${idx % 2 === 0 ? '' : 'bg-gray-50/40'}`}
                      >
                        <td className="px-3 py-3 text-xs text-gray-400">{row.id}</td>
                        <td className="px-3 py-3">
                          <span className="text-xs font-medium text-gray-700 leading-tight">{row.epic}</span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-sm font-semibold text-gray-900 leading-tight">{row.component}</span>
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-600 leading-relaxed">{row.description}</td>
                        <td className="px-3 py-3 text-center">
                          <span className={`inline-flex items-center justify-center w-10 h-7 rounded-md text-xs font-bold ${m.bg} ${m.text}`}>
                            {row.tshirt_size}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center text-sm font-mono text-gray-700">{row.min_days}</td>
                        <td className="px-3 py-3 text-center text-sm font-mono text-gray-700">{row.max_days}</td>
                        <td className={`px-3 py-3 text-xs font-semibold ${COMPLEXITY_COLOR[row.complexity] || 'text-gray-600'}`}>
                          {row.complexity}
                        </td>
                        <td className="px-3 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PHASE_COLOR[row.phase] || 'bg-gray-100 text-gray-600'}`}>
                            {row.phase}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-xs text-gray-500 italic leading-relaxed">{row.notes}</td>
                      </tr>
                    );
                  })}
                </tbody>
                {/* Totals footer */}
                <tfoot>
                  <tr className="bg-indigo-50 border-t-2 border-indigo-100 font-semibold">
                    <td colSpan={5} className="px-3 py-3 text-xs text-indigo-700">
                      Totals ({filtered.length} components)
                    </td>
                    <td className="px-3 py-3 text-center text-sm font-bold font-mono text-indigo-800">
                      {filtered.reduce((s, r) => s + r.min_days, 0).toFixed(1)}
                    </td>
                    <td className="px-3 py-3 text-center text-sm font-bold font-mono text-indigo-800">
                      {filtered.reduce((s, r) => s + r.max_days, 0).toFixed(1)}
                    </td>
                    <td colSpan={3} />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* T-shirt size legend */}
          <div className="mt-6 flex flex-wrap gap-3 items-center">
            <span className="text-xs text-gray-500 font-medium">T-shirt size key:</span>
            {SIZE_ORDER.map((s) => {
              const m = SIZE_META[s];
              return (
                <span key={s} className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold ${m.bg} ${m.text}`}>
                  <span className={`w-2 h-2 rounded-full ${m.dot}`} />
                  {m.label} · {m.days}
                </span>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
