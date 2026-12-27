import React from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Plug,
  CheckSquare,
  FileSearch,
  Code2,
  Activity,
  BookOpen,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ViewId } from '../types/brain';
import { HelpTooltip } from './HelpTooltip';

interface SidebarProps {
  activeView: ViewId;
  onSelect: (view: ViewId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  pendingCount: number;
  connectedAgentsCount: number;
  totalAgentsCount: number;
}

const NAV_ITEMS: {
  id: ViewId;
  label: string;
  tooltip: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'overview',
    label: 'Visão Geral',
    tooltip: 'Resumo do Cérebro, bolinhas de status dos agentes e últimos acertos e falhas.',
    icon: LayoutDashboard,
  },
  {
    id: 'chat',
    label: 'Chat e Roteador',
    tooltip: 'Envie comandos e veja qual camada respondeu: Regra Exata, Memória ou Professor.',
    icon: MessageSquare,
  },
  {
    id: 'agents',
    label: 'Agentes',
    tooltip: 'Teste a conexão de Hermes, OpenClaw, Playwright, n8n, FCC, Lumos e plugins.',
    icon: Plug,
  },
  {
    id: 'routines',
    label: 'Rotinas e Provas',
    tooltip: 'Gerencie rotinas provadas, lições pendentes, diário central e backups.',
    icon: CheckSquare,
  },
  {
    id: 'search',
    label: 'Busca Limpa',
    tooltip: 'Limpe HTML com anúncios e salve documentação pura em Markdown pesquisável.',
    icon: FileSearch,
  },
  {
    id: 'workbench',
    label: 'Bancada IDE',
    tooltip: 'Gere páginas HTML offline, scripts Python, fluxos n8n e baixe api_5010.py.',
    icon: Code2,
  },
  {
    id: 'activities',
    label: 'Atividades',
    tooltip: 'Histórico completo de acertos, falhas, avisos e aprovações do Cérebro.',
    icon: Activity,
  },
  {
    id: 'help',
    label: 'Guia de Uso',
    tooltip: 'Aprenda a operar o Cérebro e como substituir IA barata/Ollama com regras e SQL.',
    icon: BookOpen,
  },
];

export function Sidebar({
  activeView,
  onSelect,
  mobileOpen,
  onCloseMobile,
  pendingCount,
  connectedAgentsCount,
  totalAgentsCount,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelect('overview');
            onCloseMobile();
          }}
          className="text-left font-display text-[17px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
        >
          Cérebro
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fechar menu"
          className="lg:hidden p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Menu principal">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <HelpTooltip key={item.id} text={item.tooltip} position="right" className="w-full">
              <button
                type="button"
                onClick={() => {
                  onSelect(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-700' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'routines' && pendingCount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                    {pendingCount}
                  </span>
                )}
                {item.id === 'agents' && (
                  <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                    {connectedAgentsCount}/{totalAgentsCount}
                  </span>
                )}
              </button>
            </HelpTooltip>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 bg-slate-50/70 shrink-0">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-800">Regras ativas</p>
            <p className="mt-1">Porta 5005 (Lumos) protegida · API restrita a 127.0.0.1:5010 · Backups antes de gravar.</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[252px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
