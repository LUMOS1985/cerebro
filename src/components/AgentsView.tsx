import React, { useState } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  Shield,
  Terminal,
  Download,
} from 'lucide-react';
import { AgentCategory, AgentConnector } from '../types/brain';
import { StatusDot } from './OverviewView';
import { HelpTooltip } from './HelpTooltip';
import { downloadTextFile } from '../utils/routerEngine';

interface AgentsViewProps {
  agents: AgentConnector[];
  simulateMode: boolean;
  onToggleSimulateMode: (val: boolean) => void;
  onTestAgent: (id: string) => void;
  onTestAll: () => void;
  testingAll: boolean;
  onLogInfo: (title: string, detail: string) => void;
}

const CATEGORIES: { id: 'todos' | AgentCategory; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'nucleo', label: 'Núcleo' },
  { id: 'agente', label: 'Agentes' },
  { id: 'automacao', label: 'Automação' },
  { id: 'plugin', label: 'Plugins' },
];

export function AgentsView({
  agents,
  simulateMode,
  onToggleSimulateMode,
  onTestAgent,
  onTestAll,
  testingAll,
  onLogInfo,
}: AgentsViewProps) {
  const [filter, setFilter] = useState<'todos' | AgentCategory>('todos');
  const [selectedId, setSelectedId] = useState<string>(agents[0]?.id || 'api-5010');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const visibleAgents = filter === 'todos' ? agents : agents.filter((a) => a.category === filter);
  const selectedAgent = agents.find((a) => a.id === selectedId) || visibleAgents[0];

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onLogInfo(`Script copiado: ${label}`, 'Comando PowerShell pronto para revisar antes de executar no Windows.');
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Agentes e conectores</h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Clique em <strong>Ligar / Testar</strong> para checar cada serviço. Quando o agente responde, a bolinha fica verde.
            Navegadores em nuvem podem bloquear chamadas para <code className="text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">127.0.0.1</code> —
            use os scripts PowerShell abaixo no seu PC para diagnóstico e integração real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <HelpTooltip text="Ativa simulação local dentro deste painel para testar visualmente as bolinhas verdes sem o api_5010.py estar ligado.">
            <label className="inline-flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={simulateMode}
                onChange={(e) => onToggleSimulateMode(e.target.checked)}
                className="accent-blue-700 w-4 h-4 rounded"
              />
              Modo bancada (simular PC)
            </label>
          </HelpTooltip>

          <HelpTooltip text="Executa o teste de presença em todos os agentes, portas e plugins listados.">
            <button
              type="button"
              onClick={onTestAll}
              disabled={testingAll}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${testingAll ? 'animate-spin' : ''}`} />
              {testingAll ? 'Verificando...' : 'Testar todos'}
            </button>
          </HelpTooltip>
        </div>
      </div>

      {/* Category filter tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/60 rounded-lg w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilter(cat.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === cat.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">
        {/* Agent list */}
        <div className="xl:col-span-3 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {visibleAgents.map((agent) => {
            const isSelected = selectedAgent?.id === agent.id;
            return (
              <div
                key={agent.id}
                onClick={() => setSelectedId(agent.id)}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-colors ${
                  isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="pt-1.5">
                    <StatusDot status={agent.status} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h3 className="text-sm font-semibold text-slate-900">{agent.name}</h3>
                      {agent.protected && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Shield className="w-3 h-3" /> protegido
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{agent.description}</p>
                    <p className="text-xs font-mono text-slate-500 mt-1.5 tabular-nums">
                      {agent.statusLabel}
                      {agent.endpoint ? ` · ${agent.endpoint}` : agent.cliCommand ? ` · ${agent.cliCommand}` : ''}
                      {agent.lastChecked ? ` · ${agent.lastChecked}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
                  <HelpTooltip text={agent.tooltip} position="left">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTestAgent(agent.id);
                      }}
                      disabled={agent.status === 'checking'}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 disabled:opacity-60 transition-colors whitespace-nowrap"
                    >
                      {agent.status === 'checking' ? 'Testando...' : 'Ligar / Testar'}
                    </button>
                  </HelpTooltip>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected agent detail & PowerShell integration script */}
        {selectedAgent && (
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-5 xl:sticky xl:top-24">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
              <div className="flex items-start gap-3">
                <div className="pt-1.5">
                  <StatusDot status={selectedAgent.status} />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">{selectedAgent.name}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedAgent.statusLabel}</p>
                </div>
              </div>
            </div>

            {selectedAgent.requirementNote && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                <strong>Atenção:</strong> {selectedAgent.requirementNote}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Terminal className="w-3.5 h-3.5 text-slate-500" />
                  1. Detectar no Windows (PowerShell)
                </span>
                <button
                  type="button"
                  onClick={() => copyText(`detect-${selectedAgent.id}`, selectedAgent.detectScript, `Detectar ${selectedAgent.name}`)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                >
                  {copiedKey === `detect-${selectedAgent.id}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === `detect-${selectedAgent.id}` ? 'Copiado' : 'Copiar'}
                </button>
              </div>
              <pre className="p-3 rounded-lg bg-[#0F172A] text-slate-100 text-xs overflow-x-auto leading-relaxed">
                {selectedAgent.detectScript}
              </pre>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  2. Integrar / iniciar com segurança
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => copyText(`inst-${selectedAgent.id}`, selectedAgent.installScript, `Integrar ${selectedAgent.name}`)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                  >
                    {copiedKey === `inst-${selectedAgent.id}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === `inst-${selectedAgent.id}` ? 'Copiado' : 'Copiar'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        `integrar_${selectedAgent.id}.ps1`,
                        `# Script seguro para ${selectedAgent.name}\n# Revise antes de executar.\n\n${selectedAgent.detectScript}\n\n${selectedAgent.installScript}\n`,
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    <Download className="w-3.5 h-3.5" />
                    .ps1
                  </button>
                </div>
              </div>
              <pre className="p-3 rounded-lg bg-[#0F172A] text-slate-100 text-xs overflow-x-auto leading-relaxed">
                {selectedAgent.installScript}
              </pre>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
              Regra de segurança: nenhum script deste painel instala pacotes, clona repositórios ou altera arquivos sem sua revisão e aprovação explícita.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
