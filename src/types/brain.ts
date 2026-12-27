export type ViewId =
  | 'overview'
  | 'chat'
  | 'agents'
  | 'routines'
  | 'search'
  | 'workbench'
  | 'activities'
  | 'help';

export type AgentStatus =
  | 'connected'
  | 'disconnected'
  | 'checking'
  | 'warning'
  | 'untested';

export type AgentCategory = 'nucleo' | 'agente' | 'automacao' | 'plugin';

export interface AgentConnector {
  id: string;
  name: string;
  category: AgentCategory;
  endpoint?: string;
  cliCommand?: string;
  status: AgentStatus;
  statusLabel: string;
  lastChecked?: string;
  description: string;
  tooltip: string;
  protected?: boolean;
  requirementNote?: string;
  installScript: string;
  detectScript: string;
  latencyMs?: number;
}

export type RoutineIntent =
  | 'conversa'
  | 'diario'
  | 'memoria'
  | 'pesquisa'
  | 'ferramenta'
  | 'codar'
  | 'ide';

export type ProofStatus = 'passado' | 'pendente' | 'falhou';

export interface RoutineItem {
  id: string;
  intent: RoutineIntent;
  triggers: string[];
  action: string;
  requiresApproval: boolean;
  proof: ProofStatus;
  description: string;
  responseTemplate?: string;
  lastTested?: string;
  testSample?: string;
  testNote?: string;
}

export type ActivityOutcome = 'acerto' | 'falha' | 'aprovacao' | 'aviso';

export interface ActivityEntry {
  id: string;
  timestamp: string;
  title: string;
  detail: string;
  outcome: ActivityOutcome;
  source: string;
  tier?: 1 | 2 | 3;
}

export interface DiaryEntry {
  id: string;
  timestamp: string;
  text: string;
  kind: 'nota' | 'pesquisa_pendente' | 'licao';
}

export interface CleanDoc {
  id: string;
  title: string;
  sourceUrl: string;
  domain: string;
  savedAt: string;
  cleanMarkdown: string;
  originalBytes: number;
  cleanBytes: number;
  tags: string[];
}

export interface BackupEntry {
  id: string;
  timestamp: string;
  targetFile: string;
  backupPath: string;
  reason: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'brain';
  timestamp: string;
  text: string;
  tier?: 1 | 2 | 3;
  tierLabel?: string;
  matchedId?: string;
  requiresApproval?: boolean;
  approved?: boolean | null;
  pendingAction?: {
    kind: 'save_diary' | 'save_pending_routine' | 'save_pending_research' | 'open_workbench';
    payload: string;
    label: string;
    suggestedRoutine?: {
      intent: RoutineIntent;
      trigger: string;
      description: string;
      action: string;
    };
  };
  collisionWarning?: string;
  evidenceSources?: string[];
}

export interface UserProfile {
  nome: string;
  pastaProjeto: string;
  preferencias: string[];
  regrasSeguranca: string[];
}

export interface LocalScriptFile {
  id: string;
  filename: string;
  pathHint: string;
  language: 'python' | 'powershell' | 'json' | 'markdown';
  summary: string;
  content: string;
}

export interface PersonalityConfig {
  nomeCerebro: string;
  tom: string;
  markdown: string;
  updatedAt: string;
}

