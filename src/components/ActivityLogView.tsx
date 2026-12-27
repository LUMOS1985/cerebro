import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
  Download,
  Trash2,
} from 'lucide-react';
import { ActivityEntry, ActivityOutcome } from '../types/brain';
import { downloadTextFile } from '../utils/routerEngine';
import { HelpTooltip } from './HelpTooltip';

interface ActivityLogViewProps {
  activities: ActivityEntry[];
  onClear: () => void;
}

export function ActivityLogView({ activities, onClear }: ActivityLogViewProps) {
  const [filter, setFilter] = useState<'todas' | ActivityOutcome>('todas');
  const [query, setQuery] = useState('');

  const filtered = activities.filter((a) => {
    if (filter !== 'todas' && a.outcome !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${a.title} ${a.detail} ${a.source}`.toLowerCase().includes(q);
  });

  const exportCsv = () => {
    const header = 'timestamp,resultado,origem,camada,titulo,detalhe';
    const rows = activities.map((a) =>
      [a.timestamp, a.outcome, a.source, a.tier ?? '', a.title, a.detail]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(','),
    );
    downloadTextFile('atividades_cerebro.csv', [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Retorno de atividades</h1>
          <p className="mt-1 text-sm text-slate-600">
            Registro transparente de cada acerto, falha, aviso e pedido de aprovação executado pelo Cérebro.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <HelpTooltip text="Exporta o log completo em CSV para abrir no Excel ou LibreOffice.">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar CSV
            </button>
          </HelpTooltip>
          <HelpTooltip text="Limpa o histórico visual desta aba.">
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white border border-slate-300 text-slate-600 hover:text-red-700 hover:border-red-200 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpar
            </button>
          </HelpTooltip>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/60 rounded-lg w-fit">
          {(
            [
              ['todas', 'Todas'],
              ['acerto', 'Acertos'],
              ['falha', 'Falhas'],
              ['aprovacao', 'Aprovações'],
              ['aviso', 'Avisos'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filter === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar atividades..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Nenhuma atividade corresponde ao filtro atual.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((act) => (
              <div key={act.id} className="p-4 flex items-start gap-3 hover:bg-slate-50/70 transition-colors">
                {act.outcome === 'acerto' && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />}
                {act.outcome === 'falha' && <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />}
                {act.outcome === 'aviso' && <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />}
                {act.outcome === 'aprovacao' && <Clock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">{act.title}</h3>
                    <span className="text-xs font-mono tabular-nums text-slate-400">{act.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{act.detail}</p>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    {act.outcome} · origem: {act.source}
                    {act.tier ? ` · camada ${act.tier}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
