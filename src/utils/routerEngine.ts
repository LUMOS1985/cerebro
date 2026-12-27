import {
  ActivityEntry,
  AgentConnector,
  ChatMessage,
  CleanDoc,
  DiaryEntry,
  PersonalityConfig,
  RoutineItem,
  UserProfile,
} from '../types/brain';

export function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Checks whether a trigger matches cleanly with word boundaries.
 * Also flags short triggers (<= 3 chars) that could collide inside other words
 * if used as plain substring matching (like "oi" inside "foi").
 */
export function matchTriggerWithSafety(
  normalizedInput: string,
  rawTrigger: string,
): { matched: boolean; substringCollision: boolean } {
  const t = normalizeText(rawTrigger);
  if (!t) return { matched: false, substringCollision: false };

  const wordBoundaryRegex = new RegExp(`(^|\\s|[^a-z0-9])${escapeRegex(t)}($|\\s|[^a-z0-9])`, 'i');
  const exactBoundaryMatch = wordBoundaryRegex.test(normalizedInput);
  const rawIncludes = normalizedInput.includes(t);

  return {
    matched: exactBoundaryMatch,
    substringCollision: rawIncludes && !exactBoundaryMatch && t.length <= 3,
  };
}

export interface RouteResult {
  reply: Omit<ChatMessage, 'id' | 'role' | 'timestamp'>;
  activityOutcome: 'acerto' | 'aviso' | 'aprovacao';
  activityTitle: string;
  activityDetail: string;
}

export interface LiveBrainContext {
  routines: RoutineItem[];
  docs: CleanDoc[];
  diary: DiaryEntry[];
  profile: UserProfile;
  agents: AgentConnector[];
  activities: ActivityEntry[];
  personality: PersonalityConfig;
}

function findMentionedAgent(norm: string, agents: AgentConnector[]): AgentConnector | undefined {
  const aliasMap: Record<string, string[]> = {
    'api-5010': ['api 5010', '5010', 'api local'],
    'lumos-5005': ['lumos', '5005'],
    hermes: ['hermes'],
    openclaw: ['openclaw', 'open claw'],
    playwright: ['playwright', 'playwrite'],
    n8n: ['n8n'],
    fcc: ['fcc', 'freecodecamp', 'free code camp'],
    'plugin-omc': ['omc'],
    'plugin-claudemem': ['claudemem', 'claudemen'],
    'plugin-claudefire': ['claudefire'],
    'plugin-findskills': ['findskills', 'find skills'],
    openultron: ['openultron', 'open ultron', 'openultoron'],
    openjarvis: ['openjarvis', 'open jarvis'],
  };

  for (const agent of agents) {
    const aliases = aliasMap[agent.id] || [normalizeText(agent.name)];
    if (aliases.some((alias) => norm.includes(alias))) {
      return agent;
    }
  }
  return undefined;
}

export function routePhrase(
  input: string,
  ctx: LiveBrainContext,
): RouteResult {
  const { routines, docs, diary, profile, agents, activities, personality } = ctx;
  const trimmed = input.trim();
  const norm = normalizeText(trimmed);

  // Self-awareness: Integration status with a specific agent (e.g. "oi como esta a sua integracao com hermes?")
  const mentionedAgent = findMentionedAgent(norm, agents);
  if (
    mentionedAgent &&
    /(integracao|integrar|status|ligad|conectad|como esta|funcionando|problema|resolver|erro|usar|porta|agente)/.test(norm)
  ) {
    const statusText =
      mentionedAgent.status === 'connected'
        ? 'CONECTADO (bolinha verde)'
        : mentionedAgent.status === 'warning'
          ? 'AVISO (bolinha âmbar)'
          : mentionedAgent.status === 'disconnected'
            ? 'DESCONECTADO (bolinha vermelha)'
            : 'NÃO TESTADO (bolinha cinza)';

    const extraAdvice =
      mentionedAgent.id === 'fcc'
        ? 'Motivo: a máquina está em Node 22 e sem pnpm, mas o FCC exige Node >= 26 e pnpm >= 12. Solução: mantenha o FCC como satélite desacoplado até atualizar Node/pnpm.'
        : mentionedAgent.id === 'lumos-5005'
          ? 'O Lumos é independente e protegido na porta 5005 — nunca é encerrado pelo Cérebro. Para compartilhar minha memória com ele, faça o Lumos ler http://127.0.0.1:5010/api/universal.'
          : mentionedAgent.status === 'connected'
            ? 'Tudo pronto por aqui. Você pode manter este agente ativo ou rodar o diagnóstico completo na aba Agentes.'
            : `Como resolver: 1) Rode "python api_5010.py" na pasta do projeto. 2) Na aba Agentes, clique em "Ligar / Testar" ou copie o script PowerShell de detecção:\n${mentionedAgent.detectScript}`;

    return {
      reply: {
        text: `Integração com ${mentionedAgent.name}\nEstado atual: ${statusText} (${mentionedAgent.statusLabel})\nFunção: ${mentionedAgent.description}\n\n${extraAdvice}`,
        tier: 1,
        tierLabel: 'Camada 1 · Autodiagnóstico em tempo real',
        matchedId: mentionedAgent.id,
        requiresApproval: false,
        evidenceSources: ['painel_agentes', 'memory/CEREBRO_IDENTIDADE.md'],
      },
      activityOutcome: mentionedAgent.status === 'connected' ? 'acerto' : 'aviso',
      activityTitle: `Diagnóstico de agente: ${mentionedAgent.name}`,
      activityDetail: `Estado consultado pelo Chat: ${mentionedAgent.statusLabel}.`,
    };
  }

  // Self-awareness: Who/what am I? (reads live CEREBRO_IDENTIDADE.md!)
  if (/(o que voce e|quem e voce|sua personalidade|seu nome|sua identidade|se apresente|explique voce)/.test(norm)) {
    const cleanSnippet = personality.markdown.replace(/^#+\s*/gm, '').trim();
    return {
      reply: {
        text: `Eu sou o ${personality.nomeCerebro} (${personality.tom}).\n\nResumo da minha identidade atual (CEREBRO_IDENTIDADE.md):\n${cleanSnippet}\n\nVocê pode editar minha personalidade quando quiser em: Rotinas e Provas → Personalidade (.md).`,
        tier: 2,
        tierLabel: 'Camada 2 · RAG de Identidade (.md)',
        requiresApproval: false,
        evidenceSources: ['memory/CEREBRO_IDENTIDADE.md'],
      },
      activityOutcome: 'acerto',
      activityTitle: 'Identidade consultada via RAG .md',
      activityDetail: `Cérebro respondeu usando CEREBRO_IDENTIDADE.md (atualizado em ${personality.updatedAt}).`,
    };
  }

  // Self-awareness: What is happening with me / health / how to fix?
  if (/(o que esta acontecendo|como voce esta|esta bem|diagnostico|saude|problemas|falhas|como resolver|erro no sistema|resumo geral)/.test(norm)) {
    const connected = agents.filter((a) => a.status === 'connected').map((a) => a.name);
    const warnings = agents.filter((a) => a.status === 'warning').map((a) => `${a.name} (${a.statusLabel})`);
    const offline = agents.filter((a) => a.status === 'disconnected').length;
    const proven = routines.filter((r) => r.proof === 'passado').length;
    const pending = routines.filter((r) => r.proof === 'pendente').length;
    const recentFails = activities.filter((a) => a.outcome === 'falha').slice(0, 2);

    const fixLines = [
      offline > 0 || connected.length === 0
        ? '- Para ligar as bolinhas verdes com dados reais do PC: baixe e execute python api_5010.py na Bancada IDE, depois clique em "Testar todos" na aba Agentes.'
        : '- API/agentes testados estão respondendo normalmente.',
      warnings.length > 0 ? `- Avisos ativos: ${warnings.join(' · ')}.` : '- Nenhum aviso crítico de versão.',
      recentFails.length > 0
        ? `- Última falha registrada: ${recentFails.map((f) => `"${f.title}"`).join(' · ')}.`
        : '- Nenhuma falha recente no log de Atividades.',
    ];

    return {
      reply: {
        text: `Raio-X ao vivo do ${personality.nomeCerebro}\n\n- Agentes conectados: ${connected.length}/${agents.length}${connected.length ? ` (${connected.join(', ')})` : ''}\n- Rotinas provadas ativas: ${proven} · Pendentes: ${pending}\n- Documentos limpos no RAG local: ${docs.length} · Entradas no Diário: ${diary.length}\n\nO que resolver agora:\n${fixLines.join('\n')}`,
        tier: 1,
        tierLabel: 'Camada 1 · Estado vivo do Cérebro',
        requiresApproval: false,
        evidenceSources: ['saude.py', 'atividades', 'painel_agentes'],
      },
      activityOutcome: 'acerto',
      activityTitle: 'Raio-X de saúde solicitado no Chat',
      activityDetail: `${connected.length}/${agents.length} agentes ligados · ${proven} provadas · ${pending} pendentes.`,
    };
  }

  // Self-awareness: What can you generate / create / execute with the engines?
  if (/(o que voce pode gerar|o que pode criar|o que pode executar|com os motores|suas capacidades|o que voce faz|ferramentas que voce usa)/.test(norm)) {
    const connectedCount = agents.filter((a) => a.status === 'connected').length;
    return {
      reply: {
        text: `O que posso gerar, criar e executar agora (sem depender de IA barata para tudo):\n\n1. Páginas HTML offline autocontidas (relógio, contador regressivo, checklist) na Bancada IDE.\n2. Scripts Python seguros com backup automático e confirmação [s/N].\n3. Fluxos JSON prontos para importar no n8n.\n4. Limpeza de HTML sujo (tipo DuckDuckGo) → Markdown puro indexável no SQLite FTS5.\n5. Anotações no Diário, leitura de perfil e catálogo de rotinas provadas.\n6. Com motores externos ligados (${connectedCount} verdes neste momento): Hermes (Professor opcional), Playwright (captura real de sites), OpenClaw, FCC (validação satélite), Lumos (5005), OpenUltron e OpenJarvis via adaptador_universal.py.\n\nSempre peço sua aprovação [s/N] antes de gravar, clonar ou executar qualquer código novo.`,
        tier: 1,
        tierLabel: 'Camada 1 · Mapa de motores e capacidades',
        requiresApproval: false,
        evidenceSources: ['memory/rotinas.json', 'bancada_ide'],
      },
      activityOutcome: 'acerto',
      activityTitle: 'Mapa de capacidades consultado',
      activityDetail: `Listados motores internos e ${connectedCount} conectores verdes.`,
    };
  }

  // Self-awareness: What did you learn recently?
  if (/(o que voce aprendeu|aprendeu de novo|novas licoes|ultimos aprendizados|evolucao)/.test(norm)) {
    const licoes = diary.filter((d) => d.kind === 'licao').slice(0, 3);
    const pendentes = routines.filter((r) => r.proof === 'pendente').slice(0, 3);
    const recentDocs = docs.slice(0, 2);

    return {
      reply: {
        text: `O que aprendi e guardei recentemente:\n\n- Lições no Diário (${licoes.length} recentes):\n${licoes.map((l) => `  • ${l.text}`).join('\n') || '  • Nenhuma lição gravada ainda.'}\n\n- Documentações limpas na memória RAG (${docs.length} no total):\n${recentDocs.map((d) => `  • ${d.title} (${d.domain})`).join('\n')}\n\n- Rotinas aguardando teste para virar conhecimento fixo (${pendentes.length}):\n${pendentes.map((p) => `  • ${p.id} — gatilho: ${p.triggers[0]}`).join('\n') || '  • Nenhuma rotina pendente.'}\n\nDica: clique no botão "Boot Aprender" logo acima para eu revisar pendências e propor novos aprendizados automaticamente.`,
        tier: 2,
        tierLabel: 'Camada 2 · Memória de aprendizado',
        requiresApproval: false,
        evidenceSources: ['memory/diario_central.md', 'memory/licoes_pendentes.md', 'biblioteca_docs'],
      },
      activityOutcome: 'acerto',
      activityTitle: 'Resumo de aprendizados consultado',
      activityDetail: `${licoes.length} lições · ${docs.length} docs limpas · ${pendentes.length} pendentes.`,
    };
  }

  // Self-awareness: Universal hub (Lumos, OpenUltron, OpenJarvis) & integrable APIs/agents
  if (/(quais agentes|quais apis|openultron|openultoron|openjarvis|usar ele no lumos|cerebro universal|apis gratuitas|integrar a voce)/.test(norm)) {
    return {
      reply: {
        text: `Como usar este Cérebro de forma universal (Lumos, OpenUltron, OpenJarvis e APIs gratuitas):\n\n1. Arquitetura única: deixe o CEREBRO-BOOT-PURO rodando em http://127.0.0.1:5010 com api_5010.py + adaptador_universal.py (ambos para baixar na Bancada IDE).\n2. Clientes que podem usar o mesmo Cérebro sem duplicar memória:\n   • Lumos (porta 5005, protegido) — consulta apenas leitura e envia notas.\n   • OpenUltron / OpenJarvis — usam o Cérebro como fonte de verdade (RAG .md + rotinas provadas + travas [s/N]).\n   • n8n — importa o JSON pronto e dispara workflows locais.\n3. Agentes e plugins já mapeados no painel: Hermes, OpenClaw, Playwright, FCC (freeCodeCamp), OMC, ClaudeMem, ClaudeFire e FindSkills.\n4. Fontes e APIs gratuitas recomendadas para alimentar a memória limpa (sem lixo do DuckDuckGo): MDN Docs, Python Docs, SQLite FTS5 Docs, Playwright Docs, n8n Docs, GitHub README/API pública e SearXNG local.`,
        tier: 2,
        tierLabel: 'Camada 2 · Arquitetura Universal',
        requiresApproval: false,
        evidenceSources: ['plugins/adaptador_universal.py', 'memory/CEREBRO_IDENTIDADE.md'],
      },
      activityOutcome: 'acerto',
      activityTitle: 'Arquitetura universal explicada',
      activityDetail: 'Integração com Lumos, OpenUltron, OpenJarvis e APIs gratuitas detalhada.',
    };
  }

  // Layer 1: Deterministic Proven Routines (prova === 'passado')
  const provenRoutines = routines.filter((r) => r.proof === 'passado');
  let detectedCollision: string | undefined;

  for (const routine of provenRoutines) {
    for (const trig of routine.triggers) {
      const check = matchTriggerWithSafety(norm, trig);
      if (check.substringCollision) {
        detectedCollision = `O gatilho curto "${trig}" apareceu dentro de outra palavra, mas foi ignorado graças ao limite de palavra (\\b).`;
      }
      if (check.matched) {
        if (routine.id === 'diario_anotar') {
          const noteBody = trimmed.replace(/^(anota que|anote que|registre isso|registrar no diario)[:\s-]*/i, '').trim() || trimmed;
          return {
            reply: {
              text: `Camada 1 acionou a rotina "${routine.id}". Esta ação grava em memory/diario_central.md (backup automático em backups/). Deseja aprovar [s/N]?`,
              tier: 1,
              tierLabel: 'Camada 1 · Regra Exata (Provada)',
              matchedId: routine.id,
              requiresApproval: true,
              approved: null,
              collisionWarning: detectedCollision,
              pendingAction: {
                kind: 'save_diary',
                payload: noteBody,
                label: 'Aprovar e gravar no Diário',
              },
            },
            activityOutcome: 'aprovacao',
            activityTitle: `Aprovação pendente: ${routine.id}`,
            activityDetail: `Nota pronta para backup e gravação: "${noteBody}".`,
          };
        }

        if (routine.id === 'memoria_perfil') {
          const prefs = profile.preferencias.map((p) => `- ${p}`).join('\n');
          const rules = profile.regrasSeguranca.map((r) => `- ${r}`).join('\n');
          return {
            reply: {
              text: `Perfil local (${profile.nome})\nPasta: ${profile.pastaProjeto}\n\nPreferências:\n${prefs}\n\nTravas de segurança:\n${rules}`,
              tier: 1,
              tierLabel: 'Camada 1 · Regra Exata (Provada)',
              matchedId: routine.id,
              requiresApproval: false,
              collisionWarning: detectedCollision,
              evidenceSources: ['PERFIL_RICARDO.json'],
            },
            activityOutcome: 'acerto',
            activityTitle: `Leitura executada: ${routine.id}`,
            activityDetail: 'Perfil e travas de segurança consultados sem necessidade de IA.',
          };
        }

        if (routine.id === 'html_relogio' || routine.id === 'html_contador') {
          const kind = routine.id === 'html_relogio' ? 'Relógio HTML offline' : 'Contador regressivo offline';
          return {
            reply: {
              text: `Rotina "${routine.id}" encontrada com prova="passado". Posso abrir a Bancada IDE com o template de ${kind} pronto para visualizar e baixar.`,
              tier: 1,
              tierLabel: 'Camada 1 · Regra Exata (Provada)',
              matchedId: routine.id,
              requiresApproval: true,
              approved: null,
              pendingAction: {
                kind: 'open_workbench',
                payload: routine.id === 'html_relogio' ? 'relogio' : 'contador',
                label: `Abrir template (${kind})`,
              },
            },
            activityOutcome: 'acerto',
            activityTitle: `Template localizado: ${routine.id}`,
            activityDetail: `Pronto para geração determinística (${kind}).`,
          };
        }

        if (routine.id === 'ferramenta_status') {
          return {
            reply: {
              text: `Consulta segura registrada. Para verificar o estado real no seu PC (com bolinhas verdes), use a aba "Agentes" e clique em "Testar todos" ou rode scripts/verificar_e_integrar.ps1. Lembrete: FCC requer Node >= 26 e Lumos (5005) permanece protegido.`,
              tier: 1,
              tierLabel: 'Camada 1 · Regra Exata (Provada)',
              matchedId: routine.id,
              requiresApproval: false,
              collisionWarning: detectedCollision,
              evidenceSources: ['memory/rotinas.json', 'saude.py'],
            },
            activityOutcome: 'acerto',
            activityTitle: `Status consultado: ${routine.id}`,
            activityDetail: 'Orientado para painel de agentes e diagnóstico PowerShell.',
          };
        }

        return {
          reply: {
            text: routine.responseTemplate || `Rotina "${routine.id}" reconhecida (${routine.action}). ${routine.description}`,
            tier: 1,
            tierLabel: 'Camada 1 · Regra Exata (Provada)',
            matchedId: routine.id,
            requiresApproval: routine.requiresApproval,
            approved: routine.requiresApproval ? null : undefined,
            collisionWarning: detectedCollision,
            evidenceSources: ['memory/rotinas.json'],
          },
          activityOutcome: 'acerto',
          activityTitle: `Camada 1 respondeu: ${routine.id}`,
          activityDetail: `Gatilho "${trig}" casou sem acionar modelo de IA.`,
        };
      }
    }
  }

  // Layer 2: Hybrid Local Memory Search (.md RAG including CEREBRO_IDENTIDADE.md + docs + diary)
  const stopWords = new Set(['como', 'para', 'com', 'que', 'uma', 'por', 'das', 'dos', 'nos', 'nas', 'quero', 'preciso', 'isso', 'este', 'essa', 'sobre', 'meu', 'minha', 'fazer']);
  const tokens = Array.from(
    new Set(
      norm
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 3 && !stopWords.has(t)),
    ),
  );

  if (tokens.length > 0) {
    const scoredDocs = docs
      .map((doc) => {
        const hay = normalizeText(`${doc.title} ${doc.tags.join(' ')} ${doc.cleanMarkdown}`);
        const hits = tokens.filter((t) => hay.includes(t));
        return { doc, score: hits.length, hits };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    const scoredDiary = diary
      .map((entry) => {
        const hay = normalizeText(entry.text);
        const hits = tokens.filter((t) => hay.includes(t));
        return { entry, score: hits.length, hits };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scoredDocs.length > 0 || scoredDiary.length > 0) {
      const parts: string[] = [];
      const sources: string[] = [];

      if (scoredDocs.length > 0) {
        const top = scoredDocs[0];
        sources.push(`${top.doc.domain} (${top.doc.title})`);
        const snippet = top.doc.cleanMarkdown.replace(/\s+/g, ' ').slice(0, 260);
        parts.push(`Documento encontrado no RAG Markdown: "${top.doc.title}"\nTrecho: ${snippet}${top.doc.cleanMarkdown.length > 260 ? '...' : ''}`);
      }

      if (scoredDiary.length > 0) {
        const topD = scoredDiary[0];
        sources.push('memory/diario_central.md');
        parts.push(`Nota relacionada no Diário (${topD.entry.kind}): "${topD.entry.text}"`);
      }

      return {
        reply: {
          text: `Nenhuma regra exata casou na Camada 1, mas a Camada 2 (RAG Markdown local) encontrou material útil sem chamar IA:\n\n${parts.join('\n\n')}`,
          tier: 2,
          tierLabel: 'Camada 2 · RAG Markdown (.md + Índice)',
          requiresApproval: false,
          collisionWarning: detectedCollision,
          evidenceSources: sources,
        },
        activityOutcome: 'acerto',
        activityTitle: 'Camada 2 recuperou memória local',
        activityDetail: `Termos encontrados: ${tokens.slice(0, 5).join(', ')}. Fontes: ${sources.join(' · ')}.`,
      };
    }
  }

  // Layer 3: Optional "Professor" Proposal (never executes directly!)
  const suggestedTrigger = tokens.slice(0, 3).join(' ') || norm.slice(0, 24);
  const looksLikeCode = /(script|codigo|app|site|html|n8n|fluxo|python|api|ide|refator|automacao|bot)/.test(norm);
  const suggestedIntent = looksLikeCode ? 'codar' : 'pesquisa';

  return {
    reply: {
      text: `Não encontrei regra provada (Camada 1) nem documento/nota local (Camada 2) para "${trimmed}".\n\nProposta do Modo Professor (Camada 3 — nunca executa sozinho):\n- Intenção sugerida: ${suggestedIntent}\n- Gatilho recomendado: "${suggestedTrigger}"\n- Próximo passo seguro: salvar como pendente em memory/licoes_pendentes.md, testar com testar-boot.py e só depois promover para prova="passado".\n\nNo PC, você também pode consultar opcionalmente: hermes -z "${trimmed.replace(/"/g, '')}"`,
      tier: 3,
      tierLabel: 'Camada 3 · Proposta do Professor',
      requiresApproval: true,
      approved: null,
      collisionWarning: detectedCollision,
      pendingAction: {
        kind: looksLikeCode ? 'save_pending_routine' : 'save_pending_research',
        payload: trimmed,
        label: looksLikeCode ? 'Salvar em Rotinas Pendentes' : 'Salvar como Pesquisa Pendente',
        suggestedRoutine: {
          intent: suggestedIntent,
          trigger: suggestedTrigger,
          description: `Rotina sugerida a partir da frase: "${trimmed}"`,
          action: looksLikeCode ? 'plugins.scripts.novo_handler' : 'plugins.busca_limpa.consultar_fts',
        },
      },
    },
    activityOutcome: 'aviso',
    activityTitle: 'Camada 3 gerou proposta para revisão',
    activityDetail: `Frase sem cobertura local: "${trimmed}". Nada foi executado automaticamente.`,
  };
}

/**
 * Strips messy HTML tags, scripts, styles, ads, nav/footer boilerplate and tracking query params.
 */
export function cleanHtmlToMarkdown(rawHtml: string): {
  title: string;
  markdown: string;
  originalBytes: number;
  cleanBytes: number;
  removedItems: string[];
} {
  const originalBytes = new Blob([rawHtml]).size;
  const removedItems: string[] = [];

  if (typeof DOMParser === 'undefined') {
    const stripped = rawHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      title: 'Documento limpo',
      markdown: stripped,
      originalBytes,
      cleanBytes: new Blob([stripped]).size,
      removedItems: ['tags HTML'],
    };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, 'text/html');
  const title = doc.querySelector('h1')?.textContent?.trim() || doc.title?.trim() || 'Documento limpo';

  const junkSelectors = [
    ['script', 'scripts'],
    ['style', 'estilos CSS'],
    ['nav', 'menus de navegação'],
    ['header', 'cabeçalhos'],
    ['footer', 'rodapés'],
    ['aside', 'barras laterais'],
    ['iframe', 'iframes'],
    ['noscript', 'blocos noscript'],
    ['.ad, .ads, .advertisement, .cookie, .banner', 'anúncios/cookies'],
  ] as const;

  for (const [selector, label] of junkSelectors) {
    const nodes = doc.querySelectorAll(selector);
    if (nodes.length > 0) {
      removedItems.push(`${nodes.length} ${label}`);
      nodes.forEach((n) => n.remove());
    }
  }

  // Clean tracking query params from remaining links
  let cleanedLinks = 0;
  doc.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    try {
      const u = new URL(href);
      let changed = false;
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'ref', 'fbclid', 'gclid'].forEach((p) => {
        if (u.searchParams.has(p)) {
          u.searchParams.delete(p);
          changed = true;
        }
      });
      if (changed) {
        a.setAttribute('href', u.toString());
        cleanedLinks += 1;
      }
    } catch {
      // leave relative links intact
    }
  });
  if (cleanedLinks > 0) {
    removedItems.push(`${cleanedLinks} links com tracking limpos`);
  }

  const root = doc.querySelector('article') || doc.querySelector('main') || doc.body;
  const lines: string[] = [];

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent || '').replace(/\s+/g, ' ');
      if (txt.trim()) {
        lines.push(txt);
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      const level = tag === 'h1' ? '#' : tag === 'h2' ? '##' : '###';
      lines.push(`\n\n${level} ${(el.textContent || '').replace(/\s+/g, ' ').trim()}\n`);
      return;
    }
    if (tag === 'li') {
      lines.push(`\n- ${(el.textContent || '').replace(/\s+/g, ' ').trim()}`);
      return;
    }
    if (tag === 'code' && el.parentElement?.tagName.toLowerCase() !== 'pre') {
      lines.push(`\`${(el.textContent || '').trim()}\``);
      return;
    }
    if (tag === 'pre') {
      lines.push(`\n\n\`\`\`\n${(el.textContent || '').trim()}\n\`\`\`\n`);
      return;
    }
    if (tag === 'a') {
      const href = el.getAttribute('href');
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (href && txt) {
        lines.push(`[${txt}](${href})`);
      } else {
        lines.push(txt);
      }
      return;
    }
    if (tag === 'p') {
      lines.push('\n\n');
      el.childNodes.forEach(walk);
      lines.push('\n');
      return;
    }
    el.childNodes.forEach(walk);
  };

  root.childNodes.forEach(walk);

  const markdown = lines
    .join('')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const cleanBytes = new Blob([markdown]).size;
  return { title, markdown, originalBytes, cleanBytes, removedItems };
}

export function generateHtmlTemplate(kind: 'relogio' | 'contador' | 'checklist', customTitle?: string): string {
  if (kind === 'relogio') {
    const title = customTitle?.trim() || 'Relógio Local Offline';
    return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif}
    .box{text-align:center;padding:40px 56px;border:1px solid #334155;border-radius:16px;background:#1e293b}
    .time{font-size:clamp(2.5rem,7vw,5rem);font-variant-numeric:tabular-nums;font-weight:700;letter-spacing:.04em}
    .date{margin-top:10px;color:#94a3b8;font-size:1rem}
  </style>
</head>
<body>
  <div class="box">
    <div id="clock" class="time">00:00:00</div>
    <div id="date" class="date"></div>
  </div>
  <script>
    function tick(){
      const now = new Date();
      document.getElementById('clock').textContent = now.toLocaleTimeString('pt-BR');
      document.getElementById('date').textContent = now.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'});
    }
    tick(); setInterval(tick, 1000);
  </script>
</body>
</html>`;
  }

  if (kind === 'contador') {
    const title = customTitle?.trim() || 'Contador Regressivo';
    return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f8fafc;color:#0f172a;font-family:system-ui,sans-serif}
    .card{background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:36px 48px;text-align:center}
    #display{font-size:4rem;font-variant-numeric:tabular-nums;font-weight:700;margin:16px 0}
    button{padding:10px 18px;border:0;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:600;cursor:pointer;margin:0 4px}
    button.sec{background:#e2e8f0;color:#0f172a}
  </style>
</head>
<body>
  <div class="card">
    <h2>${title}</h2>
    <div id="display">05:00</div>
    <button onclick="start()">Iniciar</button>
    <button class="sec" onclick="pause()">Pausar</button>
    <button class="sec" onclick="resetTimer()">Zerar (5m)</button>
  </div>
  <script>
    let left = 300, t = null;
    function render(){ const m = String(Math.floor(left/60)).padStart(2,'0'), s = String(left%60).padStart(2,'0'); document.getElementById('display').textContent = m+':'+s; }
    function start(){ if(t) return; t = setInterval(()=>{ if(left>0){ left--; render(); } else pause(); }, 1000); }
    function pause(){ clearInterval(t); t = null; }
    function resetTimer(){ pause(); left = 300; render(); }
    render();
  </script>
</body>
</html>`;
  }

  const title = customTitle?.trim() || 'Checklist de Rotinas Offline';
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
  <style>
    body{margin:0;padding:40px 20px;background:#f4f6f9;color:#0f172a;font-family:system-ui,sans-serif}
    .wrap{max-width:520px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:24px}
    form{display:flex;gap:8px;margin-bottom:16px}
    input{flex:1;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px}
    button{padding:10px 16px;border:0;border-radius:8px;background:#1d4ed8;color:#fff;font-weight:600;cursor:pointer}
    li{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f1f5f9}
    ul{list-style:none;padding:0;margin:0}
  </style>
</head>
<body>
  <div class="wrap">
    <h2>${title}</h2>
    <form onsubmit="addItem(event)"><input id="inp" placeholder="Nova rotina..." required /><button>Adicionar</button></form>
    <ul id="list"></ul>
  </div>
  <script>
    const key = 'cerebro_checklist_offline';
    const items = JSON.parse(localStorage.getItem(key) || '["Rodar saude.py","Validar api_5010.py"]');
    function save(){ localStorage.setItem(key, JSON.stringify(items)); render(); }
    function addItem(e){ e.preventDefault(); const v = document.getElementById('inp').value.trim(); if(!v) return; items.push(v); document.getElementById('inp').value=''; save(); }
    function render(){ document.getElementById('list').innerHTML = items.map((t,i)=>'<li><input type="checkbox" /><span>'+t.replace(/</g,'&lt;')+'</span></li>').join(''); }
    render();
  </script>
</body>
</html>`;
}

export function generateN8nWorkflowJson(name: string, endpoint: string): string {
  const workflow = {
    name: name || 'Cérebro — Roteador e Busca Limpa',
    nodes: [
      {
        parameters: { httpMethod: 'POST', path: 'cerebro-entrada', responseMode: 'responseNode' },
        name: 'Webhook Entrada',
        type: 'n8n-nodes-base.webhook',
        typeVersion: 1,
        position: [220, 300],
      },
      {
        parameters: {
          url: `${endpoint || 'http://127.0.0.1:5010'}/api/health`,
          method: 'GET',
        },
        name: 'Consultar API Cerebro 5010',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4,
        position: [460, 300],
      },
      {
        parameters: {
          conditions: {
            boolean: [{ value1: '={{$json.ok}}', value2: true }],
          },
        },
        name: 'API Online?',
        type: 'n8n-nodes-base.if',
        typeVersion: 1,
        position: [700, 300],
      },
      {
        parameters: {
          respondWith: 'json',
          responseBody: '={{ {"status":"ok","rotinas_ativas":$json.rotinas_ativas,"regra":"Lumos 5005 protegido"} }}',
        },
        name: 'Responder Painel',
        type: 'n8n-nodes-base.respondToWebhook',
        typeVersion: 1,
        position: [940, 220],
      },
    ],
    connections: {
      'Webhook Entrada': { main: [[{ node: 'Consultar API Cerebro 5010', type: 'main', index: 0 }]] },
      'Consultar API Cerebro 5010': { main: [[{ node: 'API Online?', type: 'main', index: 0 }]] },
      'API Online?': { main: [[{ node: 'Responder Painel', type: 'main', index: 0 }]] },
    },
    active: false,
    settings: { executionOrder: 'v1' },
  };
  return JSON.stringify(workflow, null, 2);
}

export function generatePythonScript(name: string, purpose: string): string {
  const safeName = name.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase() || 'nova_rotina';
  return `"""
scripts/${safeName}.py
Finalidade: ${purpose || 'Automação determinística para o CEREBRO-BOOT-PURO'}
Gerado para revisão humana — só execute após aprovar [s/N].
"""
from pathlib import Path
from datetime import datetime
import shutil

ROOT = Path(__file__).resolve().parent.parent
BACKUPS = ROOT / "backups"

def criar_backup(arquivo: Path):
    if arquivo.exists():
        BACKUPS.mkdir(exist_ok=True)
        carimbo = datetime.now().strftime("%Y%m%d_%H%M%S")
        destino = BACKUPS / f"{arquivo.stem}_{carimbo}{arquivo.suffix}"
        shutil.copy2(arquivo, destino)
        print(f"Backup criado em: {destino}")

def executar():
    print("Iniciando ${safeName}...")
    # TODO: insira a ação validada aqui
    print("Concluído sem erros.")

if __name__ == "__main__":
    resp = input("Confirmar execução de ${safeName}? [s/N]: ").strip().lower()
    if resp == "s":
        executar()
    else:
        print("Execução cancelada pelo usuário.")
`;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
