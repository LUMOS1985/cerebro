import React, { useState, useEffect, useCallback } from 'react';
import { Menu, HelpCircle, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import {
  ActivityEntry,
  AgentConnector,
  BackupEntry,
  ChatMessage,
  CleanDoc,
  DiaryEntry,
  PersonalityConfig,
  RoutineItem,
  ViewId,
} from './types/brain';
import {
  INITIAL_ACTIVITIES,
  INITIAL_AGENTS,
  INITIAL_BACKUPS,
  INITIAL_DIARY,
  INITIAL_DOCS,
  INITIAL_PERSONALITY,
  INITIAL_PROFILE,
  INITIAL_ROUTINES,
} from './data/initialData';
import { matchTriggerWithSafety, normalizeText, nowStamp, routePhrase } from './utils/routerEngine';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { ChatRouterView } from './components/ChatRouterView';
import { AgentsView } from './components/AgentsView';
import { RoutinesView } from './components/RoutinesView';
import { CleanSearchView } from './components/CleanSearchView';
import { WorkbenchView } from './components/WorkbenchView';
import { ActivityLogView } from './components/ActivityLogView';
import { HelpGuideView } from './components/HelpGuideView';
import { HelpTooltip } from './components/HelpTooltip';

const STORAGE_KEY = 'cerebro_painel_state_v1';

const VIEW_TITLES: Record<ViewId, string> = {
  overview: 'Visão Geral',
  chat: 'Chat e Roteador',
  agents: 'Agentes',
  routines: 'Rotinas e Provas',
  search: 'Busca Limpa',
  workbench: 'Bancada IDE',
  activities: 'Atividades',
  help: 'Guia de Uso',
};

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome',
    role: 'brain',
    timestamp: nowStamp(),
    tier: 1,
    tierLabel: 'Roteador pronto',
    text: 'Olá, Ricardo. Digite um comando ou clique nos atalhos acima para testar as 3 camadas:\n1. Regra Exata (rotinas com prova="passado")\n2. Memória Híbrida (.md + Docs limpas)\n3. Proposta do Professor (pede aprovação [s/N] antes de salvar).',
  },
];

function loadSaved<T>(field: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[field] ?? fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [agents, setAgents] = useState<AgentConnector[]>(() => {
    const saved = loadSaved<AgentConnector[]>('agents', INITIAL_AGENTS);
    const existingIds = new Set(saved.map((a) => a.id));
    return [...saved, ...INITIAL_AGENTS.filter((a) => !existingIds.has(a.id))];
  });
  const [routines, setRoutines] = useState<RoutineItem[]>(() => loadSaved('routines', INITIAL_ROUTINES));
  const [diary, setDiary] = useState<DiaryEntry[]>(() => loadSaved('diary', INITIAL_DIARY));
  const [docs, setDocs] = useState<CleanDoc[]>(() => loadSaved('docs', INITIAL_DOCS));
  const [backups, setBackups] = useState<BackupEntry[]>(() => loadSaved('backups', INITIAL_BACKUPS));
  const [activities, setActivities] = useState<ActivityEntry[]>(() => loadSaved('activities', INITIAL_ACTIVITIES));
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSaved('messages', INITIAL_MESSAGES));
  const [personality, setPersonality] = useState<PersonalityConfig>(() =>
    loadSaved('personality', INITIAL_PERSONALITY),
  );

  const [simulateMode, setSimulateMode] = useState(false);
  const [testingAll, setTestingAll] = useState(false);
  const [workbenchHtmlKind, setWorkbenchHtmlKind] = useState<'relogio' | 'contador' | 'checklist' | undefined>(undefined);
  const [toast, setToast] = useState<{ kind: 'ok' | 'warn' | 'err'; text: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ agents, routines, diary, docs, backups, activities, messages, personality }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [agents, routines, diary, docs, backups, activities, messages, personality]);

  const showToast = useCallback((kind: 'ok' | 'warn' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const pushActivity = useCallback(
    (outcome: ActivityEntry['outcome'], title: string, detail: string, source: string, tier?: 1 | 2 | 3) => {
      const entry: ActivityEntry = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowStamp(),
        outcome,
        title,
        detail,
        source,
        tier,
      };
      setActivities((prev) => [entry, ...prev].slice(0, 120));
    },
    [],
  );

  const pushBackup = useCallback((targetFile: string, reason: string) => {
    const cleanStem = targetFile.split('/').pop()?.replace(/\./g, '_') || 'arquivo';
    const stamp = nowStamp().replace(/[-:\s]/g, '').slice(0, 12);
    const backup: BackupEntry = {
      id: `bk-${Date.now()}`,
      timestamp: nowStamp(),
      targetFile,
      backupPath: `backups/${cleanStem}_${stamp}.bak`,
      reason,
    };
    setBackups((prev) => [backup, ...prev].slice(0, 50));
  }, []);

  const probeLocalApi = useCallback(async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1600);
    try {
      const res = await fetch('http://127.0.0.1:5010/api/health', { signal: controller.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
    }
  }, []);

  const testSingleAgent = useCallback(
    async (agentId: string) => {
      const target = agents.find((a) => a.id === agentId);
      if (!target) return;

      setAgents((prev) =>
        prev.map((a) => (a.id === agentId ? { ...a, status: 'checking', statusLabel: 'Verificando...' } : a)),
      );

      await new Promise((r) => setTimeout(r, 380));
      const ts = nowStamp().slice(11);

      // Simulation / workbench mode for testing green indicator dots inside cloud preview
      if (simulateMode) {
        if (agentId === 'fcc') {
          setAgents((prev) =>
            prev.map((a) =>
              a.id === agentId
                ? { ...a, status: 'warning', statusLabel: 'Requer Node >= 26 (simulado)', lastChecked: ts }
                : a,
            ),
          );
          pushActivity('aviso', `${target.name}: aviso de versão`, 'Modo bancada confirmou alerta Node 22 / sem pnpm.', 'agentes');
          showToast('warn', `${target.name}: requer Node >= 26.`);
          return;
        }
        setAgents((prev) =>
          prev.map((a) =>
            a.id === agentId
              ? {
                  ...a,
                  status: 'connected',
                  statusLabel: a.protected ? 'Protegido · Conectado (simulado)' : 'Conectado (simulado)',
                  lastChecked: ts,
                }
              : a,
          ),
        );
        pushActivity('acerto', `${target.name} conectado (simulado)`, 'Indicador verde validado no Modo bancada.', 'agentes');
        showToast('ok', `${target.name} ligado (bolinha verde).`);
        return;
      }

      // Real local probe via api_5010.py when running on same PC / permitted localhost
      if (agentId === 'api-5010') {
        const data = await probeLocalApi();
        if (data?.ok) {
          setAgents((prev) =>
            prev.map((a) =>
              a.id === agentId
                ? { ...a, status: 'connected', statusLabel: `Conectado (${data.rotinas_ativas ?? 0} rotinas)`, lastChecked: ts }
                : a,
            ),
          );
          pushActivity('acerto', 'API Local 5010 conectada', 'Resposta real recebida de http://127.0.0.1:5010/api/health.', 'api_5010.py');
          showToast('ok', 'API Local 5010 conectada.');
        } else {
          setAgents((prev) =>
            prev.map((a) =>
              a.id === agentId
                ? { ...a, status: 'disconnected', statusLabel: 'Sem resposta em 127.0.0.1:5010', lastChecked: ts }
                : a,
            ),
          );
          pushActivity(
            'falha',
            'API Local 5010 inacessível',
            'Inicie python api_5010.py no PC ou ative "Modo bancada" na aba Agentes para testar os indicadores.',
            'api_5010.py',
          );
          showToast('err', '127.0.0.1:5010 não respondeu.');
        }
        return;
      }

      // Other agents rely on api_5010.py bridge
      const apiData = await probeLocalApi();
      if (apiData?.ferramentas) {
        const keyMap: Record<string, string> = {
          hermes: 'hermes',
          openclaw: 'openclaw',
          n8n: 'n8n',
        };
        const mapped = keyMap[agentId];
        if (mapped && apiData.ferramentas[mapped]) {
          const info = apiData.ferramentas[mapped];
          const ok = Boolean(info.connected);
          setAgents((prev) =>
            prev.map((a) =>
              a.id === agentId
                ? { ...a, status: ok ? 'connected' : 'disconnected', statusLabel: info.label, lastChecked: ts }
                : a,
            ),
          );
          pushActivity(ok ? 'acerto' : 'falha', `${target.name}: ${info.label}`, 'Verificado via api_5010.py.', 'api_5010.py');
          showToast(ok ? 'ok' : 'err', `${target.name}: ${info.label}`);
          return;
        }
      }

      // FCC known environment rule
      if (agentId === 'fcc') {
        setAgents((prev) =>
          prev.map((a) =>
            a.id === agentId ? { ...a, status: 'warning', statusLabel: 'Requer Node >= 26 e pnpm >= 12', lastChecked: ts } : a,
          ),
        );
        pushActivity('aviso', 'FCC permanece em aviso', 'Documentado: máquina em Node 22 e sem pnpm.', 'saude.py');
        showToast('warn', 'FCC requer Node >= 26 e pnpm >= 12.');
        return;
      }

      // Honest fallback when bridge isn't reachable
      setAgents((prev) =>
        prev.map((a) =>
          a.id === agentId
            ? {
                ...a,
                status: 'disconnected',
                statusLabel: a.protected ? 'Protegido · Ponte 5010 offline' : 'Requer api_5010.py ou script PS1',
                lastChecked: ts,
              }
            : a,
        ),
      );
      pushActivity(
        'falha',
        `${target.name}: ponte local offline`,
        'Para ligar bolinhas verdes com dados reais do PC, execute python api_5010.py ou copie o script PowerShell do agente.',
        'agentes',
      );
      showToast('warn', `${target.name}: rode api_5010.py ou ative Modo bancada.`);
    },
    [agents, probeLocalApi, pushActivity, showToast, simulateMode],
  );

  const handleTestAllAgents = useCallback(async () => {
    setTestingAll(true);
    for (const a of agents) {
      await testSingleAgent(a.id);
    }
    setTestingAll(false);
  }, [agents, testSingleAgent]);

  const handleSendChat = (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      timestamp: nowStamp(),
      text,
    };
    const result = routePhrase(text, {
      routines,
      docs,
      diary,
      profile: INITIAL_PROFILE,
      agents,
      activities,
      personality,
    });
    const brainMsg: ChatMessage = {
      id: `msg-b-${Date.now() + 1}`,
      role: 'brain',
      timestamp: nowStamp(),
      ...result.reply,
    };
    setMessages((prev) => [...prev, userMsg, brainMsg]);
    pushActivity(result.activityOutcome, result.activityTitle, result.activityDetail, 'roteador', result.reply.tier);
  };

  const handleBootLearn = () => {
    const pendingResearch = diary.filter((d) => d.kind === 'pesquisa_pendente');
    const pendingRoutines = routines.filter((r) => r.proof === 'pendente');
    const failedActivities = activities.filter((a) => a.outcome === 'falha');
    const connectedCount = agents.filter((a) => a.status === 'connected').length;

    const firstResearch = pendingResearch[0];
    const synthesizedLesson = firstResearch
      ? `Ciclo Boot Aprender consolidou pesquisa pendente: "${firstResearch.text}" — recomenda-se salvar docs oficiais limpas na aba Busca Limpa e criar rotina com prova.`
      : `Ciclo Boot Aprender revisou ${docs.length} docs limpas, ${routines.length} rotinas e ${connectedCount}/${agents.length} agentes conectados. Foco atual: ${pendingRoutines.length} rotinas aguardando teste e ${failedActivities.length} falhas registradas.`;

    pushBackup('memory/diario_central.md', 'Backup automático antes do ciclo Boot Aprender');
    setDiary((prev) => [
      {
        id: `d-learn-${Date.now()}`,
        timestamp: nowStamp(),
        kind: 'licao',
        text: synthesizedLesson,
      },
      ...prev,
    ]);

    const brainMsg: ChatMessage = {
      id: `msg-learn-${Date.now()}`,
      role: 'brain',
      timestamp: nowStamp(),
      tier: 2,
      tierLabel: 'Boot Aprender · Consolidação segura',
      text: `Ciclo de aprendizado concluído com backup em backups/:\n\n- Documentos RAG revisados: ${docs.length}\n- Rotinas pendentes para teste: ${pendingRoutines.length}\n- Pesquisas pendentes no Diário: ${pendingResearch.length}\n- Falhas recentes detectadas: ${failedActivities.length}\n\nNova lição salva em memory/diario_central.md:\n"${synthesizedLesson}"\n\nNada foi executado automaticamente no PC.`,
      evidenceSources: ['memory/diario_central.md', 'memory/licoes_pendentes.md', 'memory/CEREBRO_IDENTIDADE.md'],
    };
    setMessages((prev) => [...prev, brainMsg]);
    pushActivity('acerto', 'Ciclo Boot Aprender concluído', synthesizedLesson, 'boot_autoaperfeicoamento.py', 2);
    showToast('ok', 'Boot Aprender salvou nova lição com backup.');
  };

  const handleUpdatePersonality = (next: PersonalityConfig) => {
    pushBackup('memory/CEREBRO_IDENTIDADE.md', 'Backup antes de atualizar personalidade/RAG do Cérebro');
    setPersonality(next);
    pushActivity('acerto', 'Personalidade atualizada (.md)', `Identidade "${next.nomeCerebro}" salva no RAG local.`, 'CEREBRO_IDENTIDADE.md', 2);
    showToast('ok', 'Personalidade (.md) salva com backup.');
  };

  const handleApproveChat = (messageId: string) => {
    const target = messages.find((m) => m.id === messageId);
    if (!target?.pendingAction) return;

    const action = target.pendingAction;
    if (action.kind === 'save_diary') {
      pushBackup('memory/diario_central.md', 'Backup antes de gravar nova nota via Chat');
      setDiary((prev) => [
        { id: `d-${Date.now()}`, timestamp: nowStamp(), kind: 'nota', text: action.payload },
        ...prev,
      ]);
      pushActivity('acerto', 'Nota gravada no Diário Central', action.payload, 'diario_central.md', 1);
      showToast('ok', 'Nota salva no Diário com backup.');
    } else if (action.kind === 'save_pending_research') {
      pushBackup('memory/diario_central.md', 'Backup antes de registrar pesquisa pendente');
      setDiary((prev) => [
        { id: `d-${Date.now()}`, timestamp: nowStamp(), kind: 'pesquisa_pendente', text: action.payload },
        ...prev,
      ]);
      pushActivity('acerto', 'Pesquisa salva como pendente', action.payload, 'diario_central.md', 3);
      showToast('ok', 'Pesquisa pendente registrada.');
    } else if (action.kind === 'save_pending_routine' && action.suggestedRoutine) {
      const s = action.suggestedRoutine;
      const newRoutineId = `aprendida_${Date.now().toString().slice(-5)}`;
      pushBackup('memory/licoes_pendentes.md', 'Backup antes de salvar rotina candidata');
      setRoutines((prev) => [
        {
          id: newRoutineId,
          intent: s.intent,
          triggers: [s.trigger],
          action: s.action,
          requiresApproval: true,
          proof: 'pendente',
          description: s.description,
          testSample: action.payload,
          lastTested: 'Pendente',
          testNote: 'Criada pela Camada 3 (Professor) — teste antes de promover.',
        },
        ...prev,
      ]);
      pushActivity('acerto', `Rotina candidata salva: ${newRoutineId}`, `Gatilho: "${s.trigger}".`, 'licoes_pendentes.md', 3);
      showToast('ok', `Rotina ${newRoutineId} salva como pendente.`);
    } else if (action.kind === 'open_workbench') {
      const kind = action.payload === 'contador' ? 'contador' : 'relogio';
      setWorkbenchHtmlKind(kind);
      setActiveView('workbench');
      pushActivity('acerto', `Bancada aberta (${kind})`, 'Template HTML offline carregado.', 'bancada', 1);
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, approved: true } : m)),
    );
  };

  const handleRejectChat = (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, approved: false } : m)),
    );
    pushActivity('aviso', 'Proposta recusada pelo usuário', 'Nenhuma gravação ou execução foi realizada.', 'roteador');
  };

  const handleTestRoutine = (id: string, sample: string) => {
    const routine = routines.find((r) => r.id === id);
    if (!routine) return;
    const normSample = normalizeText(sample);
    const matched = routine.triggers.some((t) => matchTriggerWithSafety(normSample, t).matched);
    const hasShortTrigger = routine.triggers.some((t) => t.trim().length <= 3);

    const ts = nowStamp();
    const note = matched
      ? hasShortTrigger
        ? `Passou com "${sample}". Aviso: gatilho curto exige limite de palavra (\\b).`
        : `Passou no teste determinístico com "${sample}".`
      : `Falhou: frase "${sample}" não casou com nenhum gatilho.`;

    setRoutines((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, lastTested: ts, testNote: note, proof: matched ? r.proof : 'falhou' }
          : r,
      ),
    );
    pushActivity(matched ? 'acerto' : 'falha', `Teste de rotina: ${id}`, note, 'testar-boot.py', 1);
    showToast(matched ? 'ok' : 'err', matched ? `Teste passou: ${id}` : `Teste falhou: ${id}`);
  };

  const handlePromoteRoutine = (id: string) => {
    pushBackup('memory/rotinas.json', `Backup antes de promover rotina ${id} para prova="passado"`);
    setRoutines((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, proof: 'passado', lastTested: nowStamp(), testNote: 'Promovida e ativa no Roteador Camada 1.' } : r,
      ),
    );
    pushActivity('acerto', `Rotina promovida: ${id}`, 'Agora ativa na Camada 1 com backup registrado.', 'rotinas.json', 1);
    showToast('ok', `Rotina ${id} promovida para passado.`);
  };

  const handleDemoteRoutine = (id: string) => {
    pushBackup('memory/rotinas.json', `Backup antes de pausar rotina ${id}`);
    setRoutines((prev) =>
      prev.map((r) => (r.id === id ? { ...r, proof: 'pendente' } : r)),
    );
    pushActivity('aviso', `Rotina pausada: ${id}`, 'Movida de volta para pendente.', 'rotinas.json');
    showToast('warn', `Rotina ${id} pausada.`);
  };

  const handleCreateRoutine = (item: Omit<RoutineItem, 'lastTested' | 'testNote'>) => {
    pushBackup('memory/licoes_pendentes.md', `Backup antes de cadastrar ${item.id}`);
    setRoutines((prev) => [
      { ...item, lastTested: 'Pendente', testNote: 'Recém-criada. Clique em Testar antes de promover.' },
      ...prev,
    ]);
    pushActivity('acerto', `Nova rotina pendente: ${item.id}`, `Gatilhos: ${item.triggers.join(', ')}.`, 'rotinas.json');
    showToast('ok', `Rotina ${item.id} salva como pendente.`);
  };

  const handleAddDiary = (text: string, kind: DiaryEntry['kind']) => {
    pushBackup('memory/diario_central.md', 'Backup antes de gravar entrada manual');
    setDiary((prev) => [
      { id: `d-${Date.now()}`, timestamp: nowStamp(), kind, text },
      ...prev,
    ]);
    pushActivity('acerto', 'Entrada gravada no Diário', text, 'diario_central.md');
    showToast('ok', 'Salvo no Diário com backup.');
  };

  const handleSaveDoc = (doc: Omit<CleanDoc, 'id' | 'savedAt'>) => {
    const newDoc: CleanDoc = {
      ...doc,
      id: `doc-${Date.now()}`,
      savedAt: nowStamp(),
    };
    setDocs((prev) => [newDoc, ...prev]);
    pushActivity(
      'acerto',
      `Doc limpa salva: ${doc.title}`,
      `${doc.originalBytes} B reduzidos para ${doc.cleanBytes} B. Já disponível na Camada 2.`,
      'busca_limpa.py',
      2,
    );
    showToast('ok', 'Documento limpo salvo na Memória.');
  };

  const pendingCount = routines.filter((r) => r.proof === 'pendente').length;
  const connectedAgentsCount = agents.filter((a) => a.status === 'connected').length;

  return (
    <div className="min-h-screen flex bg-[#F4F6F9] text-[#0F172A]">
      <Sidebar
        activeView={activeView}
        onSelect={setActiveView}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        pendingCount={pendingCount}
        connectedAgentsCount={connectedAgentsCount}
        totalAgentsCount={agents.length}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-slate-500 truncate">
              Cérebro <span className="mx-1.5 text-slate-300">/</span>{' '}
              <span className="text-slate-900 font-semibold">{VIEW_TITLES[activeView]}</span>
            </div>
          </div>

          <HelpTooltip text="Abre o guia passo a passo e o mapa de como substituir Ollama e IA barata." position="bottom">
            <button
              type="button"
              onClick={() => setActiveView('help')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-4 h-4" />
              Ajuda
            </button>
          </HelpTooltip>
        </header>

        {/* Main viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full mx-auto">
          {activeView === 'overview' && (
            <OverviewView
              agents={agents}
              routines={routines}
              activities={activities}
              docs={docs}
              onNavigate={setActiveView}
              onTestAgent={testSingleAgent}
              onTestAllAgents={handleTestAllAgents}
              testingAll={testingAll}
            />
          )}
          {activeView === 'chat' && (
            <ChatRouterView
              messages={messages}
              onSend={handleSendChat}
              onApprove={handleApproveChat}
              onReject={handleRejectChat}
              onClear={() => setMessages(INITIAL_MESSAGES)}
              onBootLearn={handleBootLearn}
            />
          )}
          {activeView === 'agents' && (
            <AgentsView
              agents={agents}
              simulateMode={simulateMode}
              onToggleSimulateMode={(v) => {
                setSimulateMode(v);
                showToast('ok', v ? 'Modo bancada ativado (simulação local).' : 'Modo real ativado (busca 127.0.0.1:5010).');
              }}
              onTestAgent={testSingleAgent}
              onTestAll={handleTestAllAgents}
              testingAll={testingAll}
              onLogInfo={(t, d) => pushActivity('acerto', t, d, 'agentes')}
            />
          )}
          {activeView === 'routines' && (
            <RoutinesView
              routines={routines}
              diary={diary}
              backups={backups}
              personality={personality}
              onUpdatePersonality={handleUpdatePersonality}
              onTestRoutine={handleTestRoutine}
              onPromoteRoutine={handlePromoteRoutine}
              onDemoteRoutine={handleDemoteRoutine}
              onCreateRoutine={handleCreateRoutine}
              onAddDiary={handleAddDiary}
            />
          )}
          {activeView === 'search' && (
            <CleanSearchView docs={docs} onSaveDoc={handleSaveDoc} />
          )}
          {activeView === 'workbench' && (
            <WorkbenchView
              initialHtmlKind={workbenchHtmlKind}
              onLogSuccess={(t, d) => {
                pushActivity('acerto', t, d, 'bancada');
                showToast('ok', t);
              }}
            />
          )}
          {activeView === 'activities' && (
            <ActivityLogView
              activities={activities}
              onClear={() => {
                setActivities([]);
                showToast('warn', 'Histórico de atividades limpo.');
              }}
            />
          )}
          {activeView === 'help' && <HelpGuideView onNavigate={setActiveView} />}
        </main>
      </div>

      {/* Transient feedback toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-[#0F172A] text-white px-4 py-3 text-xs font-medium shadow-xl max-w-sm"
        >
          {toast.kind === 'ok' && <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />}
          {toast.kind === 'warn' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
          {toast.kind === 'err' && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
