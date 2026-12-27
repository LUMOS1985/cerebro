import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import {
  ActivityEntry,
  AgentConnector,
  CleanDoc,
  RoutineItem,
  ViewId,
} from '../types/brain';
import { HelpTooltip } from './HelpTooltip';

interface OverviewViewProps {
  agents: AgentConnector[];
  routines: RoutineItem[];
  activities: ActivityEntry[];
  docs: CleanDoc[];
  onNavigate: (view: ViewId) => void;
  onTestAgent: (id: string) => void;
  onTestAllAgents: () => void;
  testingAll: boolean;
}

export function StatusDot({ status }: { status: AgentConnector['status'] }) {
  const colorMap: Record<AgentConnector['status'], string> = {
    connected: 'bg-green-600 ring-green-100',
    checking: 'bg-amber-500 ring-amber-100 animate-pulse',
    warning: 'bg-amber-500 ring-amber-100',
    disconnected: 'bg-red-600 ring-red-100',
    untested: 'bg-slate-300 ring-slate-100',
  };
  return (
    <span
      className={`inline-block w-3 h-3 rounded-full ring-4 shrink-0 ${colorMap[status]}`}
      aria-hidden="true"
    />
  );
}

export function OverviewView({
  agents,
  routines,
  activities,
  docs,
  onNavigate,
  onTestAgent,
  onTestAllAgents,
  testingAll,
}: OverviewViewProps) {
  const provenCount = routines.filter((r) => r.proof === 'passado').length;
  const pendingCount = routines.filter((r) => r.proof === 'pendente').length;
  const successCount = activities.filter((a) => a.outcome === 'acerto').length;
  const failureCount = activities.filter((a) => a.outcome === 'falha').length;
  const connectedCount = agents.filter((a) => a.status === 'connected').length;

  const recentActivities = activities.slice(0, 5);

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Painel evolutivo do Cérebro
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
            Central determinística para substituir chamadas desnecessárias de IA barata e Ollama usando
            regras provadas, memória local (.md + SQLite FTS5) e agentes conectados com confirmação segura.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <HelpTooltip text="Testa a conexão com cada agente local e atualiza as bolinhas verdes/vermelhas.">
            <button
              type="button"
              onClick={onTestAllAgents}
              disabled={testingAll}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${testingAll ? 'animate-spin' : ''}`} />
              {testingAll ? 'Testando agentes...' : 'Testar conexões'}
            </button>
          </HelpTooltip>
          <HelpTooltip text="Abre o roteador em 3 camadas para testar frases e criar novas lições.">
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Abrir roteador
              <ArrowRight className="w-4 h-4" />
            </button>
          </HelpTooltip>
        </div>
      </section>

      {/* Metrics row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Resumo numérico">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Agentes conectados</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {connectedCount} / {agents.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">clique abaixo para testar</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rotinas provadas</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {provenCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">{pendingCount} aguardando prova</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Acertos / Falhas</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {successCount} / {failureCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">atividades registradas</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Docs limpas na base</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {docs.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">buscáveis na camada 2</p>
        </div>
      </section>

      {/* Main Agent Connection Dot Grid */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Status de conexão dos agentes</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Bolinha verde indica agente ligado · âmbar indica verificação ou aviso · vermelha indica offline.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('agents')}
            className="text-sm font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Gerenciar agentes
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {agents.map((agent) => (
            <HelpTooltip key={agent.id} text={agent.tooltip} className="w-full">
              <button
                type="button"
                onClick={() => onTestAgent(agent.id)}
                className="w-full text-left flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
              >
                <div className="pt-1">
                  <StatusDot status={agent.status} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900 truncate">{agent.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {agent.statusLabel}
                    {agent.protected ? ' · Leitura' : ''}
                  </p>
                </div>
              </button>
            </HelpTooltip>
          ))}
        </div>
      </section>

      {/* Bottom 2-column split: Recent Activity + Quick Start Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Últimos acertos e falhas</h2>
            <button
              type="button"
              onClick={() => onNavigate('activities')}
              className="text-sm font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              Ver tudo
            </button>
          </div>
          <ul className="divide-y divide-slate-100 mt-2 flex-1">
            {recentActivities.map((act) => (
              <li key={act.id} className="py-3 flex items-start gap-3">
                {act.outcome === 'acerto' && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />}
                {act.outcome === 'falha' && <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />}
                {act.outcome === 'aviso' && <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />}
                {act.outcome === 'aprovacao' && <Clock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900">{act.title}</p>
                    <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                      {act.timestamp.slice(11)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{act.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 pb-4 border-b border-slate-200">
              Por onde começar
            </h2>
            <ol className="mt-4 space-y-4 text-sm text-slate-700">
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 pt-0.5">01</span>
                <span>
                  Baixe <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">api_5010.py</code> e{' '}
                  <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">memoria_sql.py</code> na Bancada IDE.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 pt-0.5">02</span>
                <span>
                  Rode <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">python api_5010.py</code> no seu PC e clique em Testar conexões.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 pt-0.5">03</span>
                <span>
                  Limpe páginas confiáveis na aba Busca Limpa para alimentar a Camada 2 sem gastar IA.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 pt-0.5">04</span>
                <span>
                  Teste novas frases no Chat e só promova rotinas para <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">prova=&quot;passado&quot;</code> após validar.
                </span>
              </li>
            </ol>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('workbench')}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Baixar scripts locais
            </button>
            <button
              type="button"
              onClick={() => onNavigate('help')}
              className="px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors whitespace-nowrap"
            >
              Ler guia completo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
