import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  Play,
  Plus,
  Download,
  History,
} from 'lucide-react';
import {
  BackupEntry,
  DiaryEntry,
  PersonalityConfig,
  RoutineIntent,
  RoutineItem,
} from '../types/brain';
import { HelpTooltip } from './HelpTooltip';
import { downloadTextFile } from '../utils/routerEngine';

interface RoutinesViewProps {
  routines: RoutineItem[];
  diary: DiaryEntry[];
  backups: BackupEntry[];
  personality: PersonalityConfig;
  onUpdatePersonality: (next: PersonalityConfig) => void;
  onTestRoutine: (id: string, sample: string) => void;
  onPromoteRoutine: (id: string) => void;
  onDemoteRoutine: (id: string) => void;
  onCreateRoutine: (item: Omit<RoutineItem, 'lastTested' | 'testNote'>) => void;
  onAddDiary: (text: string, kind: DiaryEntry['kind']) => void;
}

type SubTab = 'rotinas' | 'diario' | 'identidade' | 'backups';

export function RoutinesView({
  routines,
  diary,
  backups,
  personality,
  onUpdatePersonality,
  onTestRoutine,
  onPromoteRoutine,
  onDemoteRoutine,
  onCreateRoutine,
  onAddDiary,
}: RoutinesViewProps) {
  const [tab, setTab] = useState<SubTab>('rotinas');
  const [filter, setFilter] = useState<'todas' | 'passado' | 'pendente'>('todas');
  const [showNew, setShowNew] = useState(false);

  const [newId, setNewId] = useState('');
  const [newIntent, setNewIntent] = useState<RoutineIntent>('conversa');
  const [newTriggers, setNewTriggers] = useState('');
  const [newAction, setNewAction] = useState('acoes.handler_custom');
  const [newDesc, setNewDesc] = useState('');
  const [newApproval, setNewApproval] = useState(true);
  const [newSample, setNewSample] = useState('');

  const [diaryText, setDiaryText] = useState('');
  const [diaryKind, setDiaryKind] = useState<DiaryEntry['kind']>('nota');

  const [draftName, setDraftName] = useState(personality.nomeCerebro);
  const [draftTone, setDraftTone] = useState(personality.tom);
  const [draftMd, setDraftMd] = useState(personality.markdown);

  const visibleRoutines =
    filter === 'todas' ? routines : routines.filter((r) => r.proof === filter);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const id = newId.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const triggers = newTriggers
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (!id || triggers.length === 0) return;
    onCreateRoutine({
      id,
      intent: newIntent,
      triggers,
      action: newAction.trim() || 'acoes.handler_custom',
      requiresApproval: newApproval,
      proof: 'pendente',
      description: newDesc.trim() || 'Rotina adicionada pelo painel para teste antes da promoção.',
      testSample: newSample.trim() || triggers[0],
    });
    setNewId('');
    setNewTriggers('');
    setNewDesc('');
    setNewSample('');
    setShowNew(false);
  };

  const handleExportJson = () => {
    const payload = routines.map((r) => ({
      id: r.id,
      intencao: r.intent,
      gatilhos: r.triggers,
      acao: r.action,
      aprovacao: r.requiresApproval,
      prova: r.proof,
      descricao: r.description,
    }));
    downloadTextFile('rotinas.json', JSON.stringify(payload, null, 2), 'application/json');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Rotinas, Provas e Memória</h1>
          <p className="mt-1 text-sm text-slate-600">
            Somente rotinas com <code className="text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">prova=&quot;passado&quot;</code> ficam ativas no Roteador de Camada 1.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <HelpTooltip text="Baixa o arquivo rotinas.json compatível com CEREBRO-BOOT-PURO/memory/rotinas.json.">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar rotinas.json
            </button>
          </HelpTooltip>
          <HelpTooltip text="Cadastra uma nova rotina como pendente para você testar antes de ativar.">
            <button
              type="button"
              onClick={() => {
                setTab('rotinas');
                setShowNew((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Nova rotina
            </button>
          </HelpTooltip>
        </div>
      </div>

      {/* Sub tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/60 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('rotinas')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'rotinas' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Rotinas ({routines.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('diario')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'diario' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Diário Central ({diary.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('identidade')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'identidade' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Personalidade (.md)
          </button>
          <button
            type="button"
            onClick={() => setTab('backups')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'backups' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Backups ({backups.length})
          </button>
        </div>

        {tab === 'rotinas' && (
          <div className="flex items-center gap-1 text-xs">
            {(['todas', 'passado', 'pendente'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                  filter === f ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {f === 'todas' ? 'Todas' : f === 'passado' ? 'Provadas' : 'Pendentes'}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'rotinas' && (
        <>
          {showNew && (
            <form
              onSubmit={handleCreate}
              className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">ID da rotina</label>
                <input
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  placeholder="ex.: backup_diario"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Intenção</label>
                <select
                  value={newIntent}
                  onChange={(e) => setNewIntent(e.target.value as RoutineIntent)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="conversa">conversa</option>
                  <option value="diario">diario</option>
                  <option value="memoria">memoria</option>
                  <option value="pesquisa">pesquisa</option>
                  <option value="ferramenta">ferramenta</option>
                  <option value="codar">codar</option>
                  <option value="ide">ide</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Gatilhos (separados por vírgula)
                </label>
                <input
                  value={newTriggers}
                  onChange={(e) => setNewTriggers(e.target.value)}
                  placeholder="fazer backup, copiar diario"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Handler / ação</label>
                <input
                  value={newAction}
                  onChange={(e) => setNewAction(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Descrição</label>
                <input
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Explique o que a rotina faz e quais arquivos toca..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  id="req-approval"
                  type="checkbox"
                  checked={newApproval}
                  onChange={(e) => setNewApproval(e.target.checked)}
                  className="accent-blue-700 w-4 h-4"
                />
                <label htmlFor="req-approval">Exigir aprovação [s/N] antes de executar</label>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNew(false)}
                  className="px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800"
                >
                  Salvar como pendente
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {visibleRoutines.map((r) => (
              <div key={r.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    {r.proof === 'passado' && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />}
                    {r.proof === 'pendente' && <Clock className="w-4 h-4 text-amber-600 shrink-0" />}
                    {r.proof === 'falhou' && <XCircle className="w-4 h-4 text-red-600 shrink-0" />}
                    <span className="font-mono text-sm font-semibold text-slate-900">{r.id}</span>
                    <span className="text-xs text-slate-500">
                      {r.intent} · prova={r.proof} · {r.requiresApproval ? 'pede [s/N]' : 'leitura livre'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{r.description}</p>
                  <p className="text-xs text-slate-500 font-mono">
                    Gatilhos: {r.triggers.join(', ')} · Ação: {r.action}
                  </p>
                  {r.testNote && (
                    <p className="text-xs text-slate-500 pt-0.5">
                      Último teste ({r.lastTested}): {r.testNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <HelpTooltip text="Executa checagem determinística e verifica se há colisão de gatilhos curtos.">
                    <button
                      type="button"
                      onClick={() => onTestRoutine(r.id, r.testSample || r.triggers[0])}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-300 text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                    >
                      <Play className="w-3 h-3" />
                      Testar
                    </button>
                  </HelpTooltip>

                  {r.proof !== 'passado' ? (
                    <HelpTooltip text="Gera backup automático e promove para prova='passado', ativando no Chat.">
                      <button
                        type="button"
                        onClick={() => onPromoteRoutine(r.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-600 text-white hover:bg-green-700 whitespace-nowrap"
                      >
                        Promover
                      </button>
                    </HelpTooltip>
                  ) : (
                    <HelpTooltip text="Move a rotina de volta para pendente (com backup) caso queira revisar.">
                      <button
                        type="button"
                        onClick={() => onDemoteRoutine(r.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 whitespace-nowrap"
                      >
                        Pausar
                      </button>
                    </HelpTooltip>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'diario' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!diaryText.trim()) return;
              onAddDiary(diaryText.trim(), diaryKind);
              setDiaryText('');
            }}
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3"
          >
            <select
              value={diaryKind}
              onChange={(e) => setDiaryKind(e.target.value as DiaryEntry['kind'])}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white"
            >
              <option value="nota">Nota</option>
              <option value="licao">Lição aprendida</option>
              <option value="pesquisa_pendente">Pesquisa pendente</option>
            </select>
            <input
              value={diaryText}
              onChange={(e) => setDiaryText(e.target.value)}
              placeholder="Registrar em memory/diario_central.md (cria backup automático)..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800 whitespace-nowrap"
            >
              Gravar no diário
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {diary.map((entry) => (
              <div key={entry.id} className="p-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {entry.kind === 'licao'
                      ? 'Lição aprendida'
                      : entry.kind === 'pesquisa_pendente'
                        ? 'Pesquisa pendente'
                        : 'Nota'}{' '}
                    · <span className="font-mono tabular-nums">{entry.timestamp}</span>
                  </p>
                  <p className="text-sm text-slate-800 mt-1">{entry.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'identidade' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Identidade e Personalidade (CEREBRO_IDENTIDADE.md)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                O Chat usa este Markdown como RAG para saber quem ele é, como falar e quais princípios seguir.
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadTextFile('CEREBRO_IDENTIDADE.md', draftMd, 'text/markdown;charset=utf-8')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200 whitespace-nowrap self-start"
            >
              <Download className="w-3.5 h-3.5" />
              Baixar .md
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nome do Cérebro</label>
              <input
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tom de comunicação</label>
              <input
                value={draftTone}
                onChange={(e) => setDraftTone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Conteúdo Markdown (RAG local)</label>
            <textarea
              value={draftMd}
              onChange={(e) => setDraftMd(e.target.value)}
              rows={12}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>
          <div className="flex justify-end">
            <HelpTooltip text="Cria backup automático e atualiza imediatamente o RAG de identidade usado pelo Chat.">
              <button
                type="button"
                onClick={() =>
                  onUpdatePersonality({
                    nomeCerebro: draftName.trim() || 'Cérebro Boot Puro',
                    tom: draftTone.trim() || 'direto em português do Brasil',
                    markdown: draftMd,
                    updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                  })
                }
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800"
              >
                Salvar personalidade (.md)
              </button>
            </HelpTooltip>
          </div>
        </div>
      )}

      {tab === 'backups' && (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {backups.map((b) => (
            <div key={b.id} className="p-4 flex items-start gap-3">
              <History className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-mono font-medium text-slate-900 truncate">{b.backupPath}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Origem: <span className="font-mono">{b.targetFile}</span> · {b.reason}
                </p>
                <p className="text-xs font-mono tabular-nums text-slate-400 mt-0.5">{b.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
