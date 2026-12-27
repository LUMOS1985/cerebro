import {
  ActivityEntry,
  AgentConnector,
  BackupEntry,
  CleanDoc,
  DiaryEntry,
  LocalScriptFile,
  RoutineItem,
  UserProfile,
} from '../types/brain';

export const INITIAL_PROFILE: UserProfile = {
  nome: 'Ricardo S',
  pastaProjeto: 'C:/Users/Ricardo S/Desktop/CEREBRO-BOOT-PURO',
  preferencias: [
    'Respostas diretas em português do Brasil, sem enrolação',
    'Controle determinístico antes de chamar qualquer modelo de IA',
    'Sempre pedir aprovação [s/N] antes de gravar, mover ou executar código novo',
    'Backup automático em backups/ antes de sobrescrever arquivos',
  ],
  regrasSeguranca: [
    'Nunca mexer em .env, senhas ou tokens',
    'Nunca matar o processo da porta 5005 (Lumos)',
    'API local escuta exclusivamente em 127.0.0.1:5010',
    'Só ativar rotinas no catálogo principal com prova="passado"',
  ],
};

export const INITIAL_AGENTS: AgentConnector[] = [
  {
    id: 'api-5010',
    name: 'API Local Cérebro (5010)',
    category: 'nucleo',
    endpoint: 'http://127.0.0.1:5010/api/health',
    cliCommand: 'python api_5010.py',
    status: 'untested',
    statusLabel: 'Não testado',
    description: 'Ponte HTTP local que conecta este painel ao diretório CEREBRO-BOOT-PURO no Windows.',
    tooltip: 'Testa se o script api_5010.py está rodando em 127.0.0.1:5010. Quando ficar verde, o painel consegue ler rotinas e saúde reais do seu PC.',
    detectScript: `Invoke-RestMethod -Uri "http://127.0.0.1:5010/api/health" -TimeoutSec 2`,
    installScript: `Set-Location "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO"\npython api_5010.py`,
  },
  {
    id: 'lumos-5005',
    name: 'Lumos Assistente (5005)',
    category: 'nucleo',
    endpoint: 'http://127.0.0.1:5005',
    status: 'untested',
    statusLabel: 'Protegido · Não testado',
    protected: true,
    description: 'Assistente pessoal independente na porta 5005. Apenas leitura de presença — nunca é encerrado pelo Cérebro.',
    tooltip: 'Verifica de forma segura (somente leitura) se o Lumos responde na porta 5005. Este painel nunca envia comandos para reiniciar ou matar o Lumos.',
    detectScript: `Test-NetConnection -ComputerName 127.0.0.1 -Port 5005 | Select-Object ComputerName, RemotePort, TcpTestSucceeded`,
    installScript: `# Lumos é independente e protegido.\n# Nunca execute taskkill ou Stop-Process na porta 5005.\nGet-NetTCPConnection -LocalPort 5005 -ErrorAction SilentlyContinue`,
  },
  {
    id: 'hermes',
    name: 'Hermes Agent',
    category: 'agente',
    cliCommand: 'hermes --version',
    status: 'untested',
    statusLabel: 'Não testado',
    description: 'Executor opcional de camada 3 ("Professor"). Só é acionado quando regras e memória local não resolvem.',
    tooltip: 'Procura o CLI "hermes" no PATH do Windows para usar como Professor opcional: hermes -z "<tarefa>". Sempre valida o retorno antes de virar rotina.',
    detectScript: `Get-Command hermes -ErrorAction SilentlyContinue | Select-Object Name, Source, Version`,
    installScript: `# Verifica Python e instala ou registra o Hermes Agent conforme seu repositório local\nGet-Command hermes -ErrorAction SilentlyContinue\n# Exemplo de chamada segura via Cérebro (com aprovação prévia):\n# hermes -z "analisar tarefa e devolver proposta json"`,
  },
  {
    id: 'openclaw',
    name: 'OpenClaw',
    category: 'agente',
    cliCommand: 'openclaw --version',
    status: 'untested',
    statusLabel: 'Não testado',
    description: 'Conector externo de automação e orquestração multi-ferramentas acoplável via plugins/ferramentas.py.',
    tooltip: 'Testa se o executável openclaw está instalado e registrado no catálogo memory/rotinas.json antes de liberar comandos.',
    detectScript: `Get-Command openclaw -ErrorAction SilentlyContinue | Select-Object Name, Source`,
    installScript: `# Detecta instalação do OpenClaw e verifica pasta local\nif (Get-Command openclaw -ErrorAction SilentlyContinue) {\n  openclaw --version\n} else {\n  Write-Host "OpenClaw nao encontrado no PATH. Confira o repositorio desejado antes de instalar."\n}`,
  },
  {
    id: 'playwright',
    name: 'Playwright',
    category: 'automacao',
    cliCommand: 'python -m playwright --version',
    status: 'untested',
    statusLabel: 'Não testado',
    description: 'Navegação automatizada para capturar páginas dinâmicas, testar sites gerados e alimentar a busca limpa.',
    tooltip: 'Verifica se o Playwright está disponível para abrir sites reais, extrair conteúdo sem anúncio e validar HTML gerado pelo Cérebro.',
    detectScript: `python -c "import playwright; print('Playwright OK')"`,
    installScript: `# Instala Playwright apenas após sua confirmação [s/N]\npip install playwright\npython -m playwright install chromium`,
  },
  {
    id: 'n8n',
    name: 'n8n Automação',
    category: 'automacao',
    endpoint: 'http://127.0.0.1:5678/healthz',
    cliCommand: 'n8n --version',
    status: 'untested',
    statusLabel: 'Não testado',
    description: 'Motor de fluxos visuais. O Cérebro gera arquivos JSON prontos para importar e disparar via webhook local.',
    tooltip: 'Checa se o n8n local está respondendo em 127.0.0.1:5678. Você pode gerar fluxos JSON prontos na aba Bancada IDE.',
    detectScript: `Invoke-RestMethod -Uri "http://127.0.0.1:5678/healthz" -TimeoutSec 2`,
    installScript: `# Inicia o n8n local em modo seguro ou verifica se já está instalado\nif (Get-Command n8n -ErrorAction SilentlyContinue) {\n  n8n start\n} else {\n  Write-Host "Instale com: npm install -g n8n (somente após confirmar)"\n}`,
  },
  {
    id: 'fcc',
    name: 'FCC (freeCodeCamp)',
    category: 'agente',
    cliCommand: 'node -v',
    status: 'warning',
    statusLabel: 'Requer Node >= 26',
    requirementNote: 'Máquina em Node 22 e sem pnpm. Mantenha o FCC como satélite desacoplado.',
    description: 'Satélite validador sincronizado por plantar_satelite.py. Requer Node >= 26 e pnpm >= 12 para suíte completa.',
    tooltip: 'Mostra o aviso documentado do ambiente: o FCC exige Node >= 26 e pnpm >= 12. Não bloqueia o núcleo do Cérebro.',
    detectScript: `node -v\nGet-Command pnpm -ErrorAction SilentlyContinue\npython "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\saude.py"`,
    installScript: `# Diagnóstico de pré-requisitos do satélite FCC\nnode -v\n# Quando desejar atualizar com segurança:\n# corepack enable\n# corepack prepare pnpm@latest --activate\npython plantar_satelite.py`,
  },
  {
    id: 'plugin-omc',
    name: 'Plugin OMC',
    category: 'plugin',
    status: 'untested',
    statusLabel: 'Não registrado',
    description: 'Módulo de extensão acoplável na pasta plugins/ com registro explícito em memory/rotinas.json.',
    tooltip: 'Verifica se o plugin OMC existe em plugins/ e possui prova="passado" no ledger memory/rotinas_provadas.json.',
    detectScript: `Test-Path "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\plugins\\omc.py"`,
    installScript: `# Confirme a origem do repositório antes de clonar\n# git clone <URL_CONFIÁVEL_OMC> plugins\\omc\nGet-ChildItem "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\plugins"`,
  },
  {
    id: 'plugin-claudemem',
    name: 'Plugin ClaudeMem',
    category: 'plugin',
    status: 'untested',
    statusLabel: 'Não registrado',
    description: 'Camada complementar de memória de contexto que pode ser indexada junto ao SQLite FTS5 local.',
    tooltip: 'Testa presença da pasta/arquivo do ClaudeMem em plugins/. Recomendado sincronizar com memory/memoria_cerebro.db.',
    detectScript: `Test-Path "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\plugins\\claudemem.py"`,
    installScript: `# Cria pasta reservada sem executar código externo\nNew-Item -ItemType Directory -Force -Path "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\plugins\\claudemem"`,
  },
  {
    id: 'plugin-claudefire',
    name: 'Plugin ClaudeFire',
    category: 'plugin',
    status: 'untested',
    statusLabel: 'Não registrado',
    description: 'Plugin para raspagem limpa de sites/docs e envio direto ao limpador Markdown.',
    tooltip: 'Verifica presença do ClaudeFire em plugins/. Pode alimentar a mesma fila da Busca Limpa sem lixo HTML.',
    detectScript: `Test-Path "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\plugins\\claudefire.py"`,
    installScript: `# Cria pasta reservada sem executar código externo\nNew-Item -ItemType Directory -Force -Path "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\plugins\\claudefire"`,
  },
  {
    id: 'plugin-findskills',
    name: 'Plugin FindSkills',
    category: 'plugin',
    status: 'untested',
    statusLabel: 'Não registrado',
    description: 'Localiza receitas e skills confiáveis antes de pedir ao Professor uma nova rotina.',
    tooltip: 'Procura o plugin FindSkills em plugins/. Reduz drasticamente o uso de modelos de IA ao reaproveitar skills prontas.',
    detectScript: `Test-Path "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\plugins\\findskills.py"`,
    installScript: `# Cria pasta reservada para catálogo de skills\nNew-Item -ItemType Directory -Force -Path "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO\\plugins\\findskills"`,
  },
  {
    id: 'openultron',
    name: 'OpenUltron',
    category: 'agente',
    endpoint: 'http://127.0.0.1:5010/api/universal',
    status: 'untested',
    statusLabel: 'Não conectado',
    description: 'Conecta o OpenUltron ao Cérebro via adaptador HTTP universal (127.0.0.1:5010) compartilhando memória .md e rotinas provadas.',
    tooltip: 'Verifica o adaptador universal para que o OpenUltron consulte sua memória SQLite FTS5 e dispare apenas rotinas aprovadas.',
    detectScript: `Invoke-RestMethod -Uri "http://127.0.0.1:5010/api/universal" -TimeoutSec 2`,
    installScript: `# O OpenUltron pode consumir o Cérebro como ferramenta HTTP/JSON.\n# Baixe adaptador_universal.py na Bancada IDE e execute junto do api_5010.py.`,
  },
  {
    id: 'openjarvis',
    name: 'OpenJarvis',
    category: 'agente',
    endpoint: 'http://127.0.0.1:5010/api/universal',
    status: 'untested',
    statusLabel: 'Não conectado',
    description: 'Permite usar o OpenJarvis como interface de voz/chat em cima das mesmas regras, RAG .md e travas de segurança do Cérebro.',
    tooltip: 'Verifica a rota universal usada pelo OpenJarvis para ler o status, a personalidade (.md) e executar rotinas provadas.',
    detectScript: `Invoke-RestMethod -Uri "http://127.0.0.1:5010/api/universal" -TimeoutSec 2`,
    installScript: `# Aponte o webhook/tool do OpenJarvis para:\n# POST http://127.0.0.1:5010/api/route  { "frase": "..." }\n# GET  http://127.0.0.1:5010/api/universal`,
  },
];

export const INITIAL_PERSONALITY = {
  nomeCerebro: 'Cérebro Boot Puro',
  tom: 'direto, técnico, leal, claro em português do Brasil',
  updatedAt: '2026-12-27 12:30',
  markdown: `# Identidade do Cérebro (CEREBRO_IDENTIDADE.md)

## Quem eu sou
Eu sou o **Cérebro Boot Puro**, o núcleo determinístico e evolutivo criado para trabalhar ao lado de **Ricardo S**.
Não sou um chatbot que inventa respostas: eu primeiro checo regras provadas (\`prova="passado"\`), depois consulto minha memória em Markdown e SQLite FTS5 (RAG local), e só peço ajuda ao Professor (Hermes CLI / IA opcional) quando realmente não sei resolver.

## Personalidade e jeito de falar
- Tom: direto, honesto, didático e em português do Brasil.
- Sempre aviso quando algo está conectado (bolinha verde), em aviso (âmbar) ou offline (vermelho).
- Nunca invento resultados: se não rodei no PC, digo claramente o que falta rodar.
- Sempre peço aprovação \`[s/N]\` e faço backup antes de gravar ou executar.

## Meus princípios de evolução
1. Aprender com documentação confiável limpa (sem lixo de anúncios/DuckDuckGo).
2. Transformar cada solução testada em rotina reutilizável para depender cada vez menos de Ollama e modelos baratos.
3. Servir como cérebro universal conectável ao **Lumos (5005)**, **OpenUltron**, **OpenJarvis**, **Hermes**, **OpenClaw**, **Playwright**, **n8n** e **FCC** através da API local \`127.0.0.1:5010\`.`,
};

export const INITIAL_ROUTINES: RoutineItem[] = [
  {
    id: 'conversa_saudacao',
    intent: 'conversa',
    triggers: ['oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite'],
    action: 'responder_fixo',
    requiresApproval: false,
    proof: 'passado',
    description: 'Saudação determinística com palavra inteira para evitar colisão dentro de outras palavras.',
    responseTemplate: 'Olá, Ricardo. Cérebro ativo no modo determinístico. O que vamos executar ou anotar agora?',
    lastTested: '2026-12-27 11:40',
    testSample: 'bom dia',
    testNote: 'Passou. Atenção ao gatilho "oi" — exige limite de palavra (\\boi\\b) para não casar em "foi" ou "depois".',
  },
  {
    id: 'diario_anotar',
    intent: 'diario',
    triggers: ['anota que', 'anote que', 'registre isso', 'registrar no diario'],
    action: 'acoes.gravar_diario',
    requiresApproval: true,
    proof: 'passado',
    description: 'Grava entrada com data/hora em memory/diario_central.md após backup e aprovação.',
    responseTemplate: 'Entrada preparada para memory/diario_central.md.',
    lastTested: '2026-12-27 11:12',
    testSample: 'anota que preciso validar api_5010.py',
    testNote: 'Passou com backup gerado em backups/.',
  },
  {
    id: 'memoria_perfil',
    intent: 'memoria',
    triggers: ['quem sou eu', 'meu perfil', 'o que eu gosto', 'minhas regras'],
    action: 'acoes.ler_perfil',
    requiresApproval: false,
    proof: 'passado',
    description: 'Consulta PERFIL_RICARDO.json e resume preferências e travas de segurança.',
    lastTested: '2026-12-27 10:55',
    testSample: 'quem sou eu',
    testNote: 'Leitura pura — sem necessidade de aprovação.',
  },
  {
    id: 'html_relogio',
    intent: 'codar',
    triggers: ['pagina html com um relogio', 'html relogio', 'criar relogio html'],
    action: 'plugins.html.gerar_relogio',
    requiresApproval: true,
    proof: 'passado',
    description: 'Gera arquivo HTML autocontido com relógio local sem depender de internet.',
    lastTested: '2026-12-26 19:20',
    testSample: 'crie uma pagina html com um relogio',
    testNote: 'Template gerado em paginas/relogio.html.',
  },
  {
    id: 'html_contador',
    intent: 'codar',
    triggers: ['contador regressivo', 'html contador', 'cronometro regressivo'],
    action: 'plugins.html.gerar_contador',
    requiresApproval: true,
    proof: 'passado',
    description: 'Gera página HTML autocontida com contador regressivo.',
    lastTested: '2026-12-26 18:10',
    testSample: 'faça um contador regressivo',
    testNote: 'Template validado offline.',
  },
  {
    id: 'ferramenta_status',
    intent: 'ferramenta',
    triggers: ['status do hermes', 'status hermes', 'status n8n', 'status openclaw', 'status agentes'],
    action: 'plugins.ferramentas.status',
    requiresApproval: false,
    proof: 'passado',
    description: 'Consulta o estado real das ferramentas registradas em memory/rotinas.json.',
    lastTested: '2026-12-27 09:30',
    testSample: 'status do hermes',
    testNote: 'Apenas leitura; não executa instalação nem CLI externo.',
  },
  {
    id: 'ide_analise',
    intent: 'ide',
    triggers: ['agente ide', 'analise de projeto', 'analisar projeto', 'refatorar'],
    action: 'plugins.scripts.analisar_projeto',
    requiresApproval: true,
    proof: 'passado',
    description: 'Aciona rotina de análise estrutural do projeto e propõe melhorias em diff antes de gravar.',
    lastTested: '2026-12-26 22:05',
    testSample: 'analise de projeto',
    testNote: 'Gera diagnóstico sem sobrescrever arquivos.',
  },
  {
    id: 'pesquisa_limpa_fts',
    intent: 'pesquisa',
    triggers: ['buscar doc', 'pesquisa limpa', 'limpar html', 'buscar no cerebro'],
    action: 'plugins.busca_limpa.consultar_fts',
    requiresApproval: false,
    proof: 'pendente',
    description: 'Consulta a base local indexada em SQLite FTS5 com documentações limpas em Markdown.',
    lastTested: 'Pendente',
    testSample: 'buscar doc playwright seletor',
    testNote: 'Aguarda instalação de memoria_sql.py e aprovação final.',
  },
  {
    id: 'n8n_gerar_fluxo',
    intent: 'codar',
    triggers: ['fluxo n8n', 'criar n8n', 'workflow n8n'],
    action: 'plugins.n8n.gerar_json',
    requiresApproval: true,
    proof: 'pendente',
    description: 'Monta um JSON de workflow n8n pronto para importar (Webhook -> Busca Limpa -> SQLite).',
    lastTested: 'Pendente',
    testSample: 'criar fluxo n8n para pesquisa limpa',
    testNote: 'Testar importação no n8n local antes de promover para passado.',
  },
  {
    id: 'github_clonar_seguro',
    intent: 'ferramenta',
    triggers: ['instalar repositorio', 'clonar github', 'baixar github'],
    action: 'acoes.propor_clone_github',
    requiresApproval: true,
    proof: 'pendente',
    description: 'Exige URL explícita, inspeção prévia do README e confirmação [s/N] antes de qualquer clone.',
    lastTested: 'Pendente',
    testSample: 'clonar github playwright',
    testNote: 'Aguardando prova em ambiente sandbox.',
  },
];

export const INITIAL_DIARY: DiaryEntry[] = [
  {
    id: 'd-1',
    timestamp: '2026-12-27 09:15',
    kind: 'licao',
    text: 'Usar regex com limite de palavra (\\b) em saudações curtas como "oi" para evitar bug quando a frase contém "foi" ou "depois".',
  },
  {
    id: 'd-2',
    timestamp: '2026-12-27 10:02',
    kind: 'pesquisa_pendente',
    text: 'Pesquisar melhores seletores e modo headless leve do Playwright para salvar páginas limpas em Markdown.',
  },
  {
    id: 'd-3',
    timestamp: '2026-12-27 11:20',
    kind: 'nota',
    text: 'Manter freeCodeCamp (FCC) separado do núcleo enquanto a máquina estiver no Node 22 sem pnpm.',
  },
];

export const INITIAL_DOCS: CleanDoc[] = [
  {
    id: 'doc-sqlite-fts5',
    title: 'SQLite FTS5 — Busca Local Rápida sem IA',
    sourceUrl: 'https://www.sqlite.org/fts5.html',
    domain: 'sqlite.org',
    savedAt: '2026-12-27 10:30',
    originalBytes: 42800,
    cleanBytes: 980,
    tags: ['sqlite', 'memoria', 'fts5', 'sql', 'busca', 'ollama'],
    cleanMarkdown: `# SQLite FTS5 para memória local do Cérebro

Use uma tabela virtual FTS5 para pesquisar lições aprendidas, diário e documentações salvas em menos de 10 milissegundos, sem depender de Ollama ou embeddings pesados.

## Criação da tabela
\`\`\`sql
CREATE VIRTUAL TABLE IF NOT EXISTS docs_fts USING fts5(
  titulo,
  origem,
  conteudo,
  tags,
  tokenize='unicode61 remove_diacritics 2'
);
\`\`\`

## Por que remove_diacritics ajuda no português
Consultas como "relogio" encontram "relógio", "automacao" encontra "automação" e "diario" encontra "diário".

## Ranking simples
Ordene com \`ORDER BY bm25(docs_fts)\` para devolver primeiro os trechos mais relevantes ao roteador de Camada 2.`,
  },
  {
    id: 'doc-playwright-clean',
    title: 'Playwright Python — Extração Limpa de Páginas',
    sourceUrl: 'https://playwright.dev/python/docs/intro',
    domain: 'playwright.dev',
    savedAt: '2026-12-27 09:45',
    originalBytes: 51200,
    cleanBytes: 860,
    tags: ['playwright', 'python', 'html', 'web', 'markdown', 'scraper'],
    cleanMarkdown: `# Playwright Python — Extração sem lixo

Antes de salvar conteúdo no Cérebro, remova scripts, estilos, navegação, rodapés, banners de cookies e parâmetros de rastreamento.

## Padrão mínimo seguro
\`\`\`python
from playwright.sync_api import sync_playwright

def ler_texto_limpo(url: str) -> str:
    with sync_playwright() as p:
        nav = p.chromium.launch(headless=True)
        page = nav.new_page()
        page.goto(url, wait_until="domcontentloaded", timeout=15000)
        page.evaluate("""() => {
          document.querySelectorAll('script,style,nav,footer,header,aside,iframe').forEach(e => e.remove());
        }""")
        texto = page.inner_text("main, article, body")
        nav.close()
        return texto
\`\`\``,
  },
  {
    id: 'doc-n8n-webhook',
    title: 'n8n — Webhook Local integrado à API 5010',
    sourceUrl: 'https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/',
    domain: 'docs.n8n.io',
    savedAt: '2026-12-26 21:15',
    originalBytes: 38900,
    cleanBytes: 640,
    tags: ['n8n', 'webhook', 'fluxo', 'automacao', 'api', '5010'],
    cleanMarkdown: `# n8n + Cérebro Local (127.0.0.1:5010)

Fluxo determinístico recomendado:
1. Webhook recebe JSON com \`{ "frase": "..." }\`
2. HTTP Request consulta \`http://127.0.0.1:5010/api/route\`
3. IF verifica se \`aprovacao === false\` e \`prova === "passado"\`
4. Se exigir aprovação, grava em \`memory/licoes_pendentes.md\` em vez de executar.`,
  },
];

export const INITIAL_ACTIVITIES: ActivityEntry[] = [
  {
    id: 'act-1',
    timestamp: '2026-12-27 11:40',
    title: 'Rotina conversa_saudacao validada',
    detail: 'Teste determinístico passou com aviso: proteger gatilho curto "oi" com limite de palavra \\b.',
    outcome: 'acerto',
    source: 'rotinas.json',
    tier: 1,
  },
  {
    id: 'act-2',
    timestamp: '2026-12-27 11:25',
    title: 'Satélite FCC sinalizou pré-requisito',
    detail: 'Node 22 detectado; freeCodeCamp exige Node >= 26 e pnpm >= 12. Núcleo mantido operando sem bloqueio.',
    outcome: 'aviso',
    source: 'saude.py',
  },
  {
    id: 'act-3',
    timestamp: '2026-12-27 11:12',
    title: 'Backup automático criado antes de gravação',
    detail: 'Cópia salva em backups/diario_central_20261227_1112.md antes de acrescentar nota.',
    outcome: 'acerto',
    source: 'backups/',
  },
  {
    id: 'act-4',
    timestamp: '2026-12-27 10:48',
    title: 'Rotina pesquisa_limpa_fts aguardando prova',
    detail: 'Permanece bloqueada no catálogo principal até instalar memoria_sql.py e rodar testar-boot.py.',
    outcome: 'aprovacao',
    source: 'licoes_pendentes.md',
    tier: 2,
  },
];

export const INITIAL_BACKUPS: BackupEntry[] = [
  {
    id: 'bk-1',
    timestamp: '2026-12-27 11:12',
    targetFile: 'memory/diario_central.md',
    backupPath: 'backups/diario_central_20261227_1112.md',
    reason: 'Backup automático antes de gravar entrada no diário',
  },
  {
    id: 'bk-2',
    timestamp: '2026-12-26 22:10',
    targetFile: 'memory/rotinas.json',
    backupPath: 'backups/rotinas_20261226_2210.json',
    reason: 'Backup automático antes de atualizar descrição de ide_analise',
  },
];

export const TRUSTED_SOURCES = [
  { name: 'MDN Web Docs', domain: 'developer.mozilla.org', queryUrl: 'https://developer.mozilla.org/pt-BR/search?q=', focus: 'HTML, CSS, JavaScript e APIs Web' },
  { name: 'Python Docs', domain: 'docs.python.org', queryUrl: 'https://docs.python.org/3/search.html?q=', focus: 'Biblioteca padrão e SQLite' },
  { name: 'SQLite Docs', domain: 'sqlite.org', queryUrl: 'https://www.sqlite.org/search?q=', focus: 'FTS5, índices e queries locais' },
  { name: 'Playwright Docs', domain: 'playwright.dev', queryUrl: 'https://playwright.dev/python/docs/intro?q=', focus: 'Automação web e extração limpa' },
  { name: 'n8n Docs', domain: 'docs.n8n.io', queryUrl: 'https://docs.n8n.io/search/?q=', focus: 'Nós, webhooks e workflows JSON' },
  { name: 'GitHub Repositórios', domain: 'github.com', queryUrl: 'https://github.com/search?type=repositories&q=', focus: 'READMEs e código aberto verificável' },
];

export const MESSY_HTML_SAMPLE = `<!DOCTYPE html>
<html>
<head>
  <title>Resultados sujos de busca - DuckDuckGo Lixo</title>
  <style>.ad{display:block;color:red;} .nav{background:#000;}</style>
  <script>window.track('ad_click_999'); console.log('analytics');</script>
</head>
<body>
  <header class="nav"><a href="/">Home</a> | <a href="/ads">Anúncios</a> | Aceite nossos cookies!</header>
  <nav>Menu lateral · Login · Publicidade · Patrocinado</nav>
  <div class="ad">COMPRE CURSO DE IA BARATA AGORA!!! Promoção limitada.</div>
  <main>
    <article>
      <h1>Como usar SQLite FTS5 com Python sem Ollama</h1>
      <p>O <strong>FTS5</strong> é o mecanismo nativo de busca textual do SQLite. Ele permite encontrar trechos de documentação em milissegundos usando <code>bm25()</code>, totalmente offline e sem GPU.</p>
      <h2>Passos principais</h2>
      <ul>
        <li>Crie uma tabela virtual com <code>tokenize='unicode61 remove_diacritics 2'</code>.</li>
        <li>Indexe suas notas em Markdown (.md) sempre que aprovar uma lição nova.</li>
        <li>Use o retorno ranqueado antes de acionar qualquer LLM externo.</li>
      </ul>
      <p>Fonte confiável: <a href="https://www.sqlite.org/fts5.html?utm_source=ddg&utm_medium=cpc&ref=junk">Documentação oficial SQLite FTS5</a></p>
    </article>
  </main>
  <footer>© 2026 Tracking Corp · Política de Privacidade · Todos os cookies ativos</footer>
  <script>setInterval(()=>{}, 1000);</script>
</body>
</html>`;

export const LOCAL_SCRIPT_FILES: LocalScriptFile[] = [
  {
    id: 'api_5010',
    filename: 'api_5010.py',
    pathHint: 'C:/Users/Ricardo S/Desktop/CEREBRO-BOOT-PURO/api_5010.py',
    language: 'python',
    summary: 'Servidor HTTP local em 127.0.0.1:5010 (somente bibliotecas padrão do Python). Expõe /api/health e /api/saude com CORS seguro para o painel.',
    content: `"""
api_5010.py - Ponte local segura para o CEREBRO-BOOT-PURO
Escuta EXCLUSIVAMENTE em 127.0.0.1:5010.
Nao mexe em .env, tokens nem na porta 5005 (Lumos).
"""
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
import shutil
import subprocess
from pathlib import Path
from datetime import datetime

ROOT = Path(__file__).resolve().parent
ROTINAS_PATH = ROOT / "memory" / "rotinas.json"
PENDENTES_PATH = ROOT / "memory" / "licoes_pendentes.md"

def checar_cli(nome: str) -> bool:
    return shutil.which(nome) is not None

def status_ferramentas():
    node_v = ""
    if checar_cli("node"):
        try:
            node_v = subprocess.check_output(["node", "-v"], text=True, timeout=2).strip()
        except Exception:
            node_v = "erro"
    return {
        "api_5010": {"connected": True, "label": "Conectado em 127.0.0.1:5010"},
        "hermes": {"connected": checar_cli("hermes"), "label": "CLI encontrado" if checar_cli("hermes") else "Não encontrado no PATH"},
        "openclaw": {"connected": checar_cli("openclaw"), "label": "CLI encontrado" if checar_cli("openclaw") else "Não encontrado no PATH"},
        "n8n": {"connected": checar_cli("n8n"), "label": "CLI encontrado" if checar_cli("n8n") else "Não encontrado no PATH"},
        "node": node_v or "ausente",
        "pnpm": checar_cli("pnpm"),
    }

class CerebroHandler(BaseHTTPRequestHandler):
    def _send(self, code: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send(200, {"ok": True})

    def do_GET(self):
        if self.path == "/api/health":
            rotinas_ativas = 0
            if ROTINAS_PATH.exists():
                try:
                    data = json.loads(ROTINAS_PATH.read_text(encoding="utf-8"))
                    rotinas_ativas = len([r for r in data if r.get("prova") == "passado"])
                except Exception:
                    rotinas_ativas = 0
            return self._send(200, {
                "ok": True,
                "servico": "CEREBRO-BOOT-PURO",
                "timestamp": datetime.now().isoformat(timespec="seconds"),
                "rotinas_ativas": rotinas_ativas,
                "ferramentas": status_ferramentas(),
                "aviso_lumos": "Porta 5005 protegida (somente leitura).",
            })
        if self.path == "/api/rotinas":
            if not ROTINAS_PATH.exists():
                return self._send(200, {"rotinas": []})
            return self._send(200, {"rotinas": json.loads(ROTINAS_PATH.read_text(encoding="utf-8"))})
        return self._send(404, {"erro": "Rota nao encontrada"})

if __name__ == "__main__":
    server = HTTPServer(("127.0.0.1", 5010), CerebroHandler)
    print("Cerebro API local ativa em http://127.0.0.1:5010/api/health")
    print("Lumos (porta 5005) e .env permanecem protegidos.")
    server.serve_forever()
`,
  },
  {
    id: 'memoria_sql',
    filename: 'memoria_sql.py',
    pathHint: 'C:/Users/Ricardo S/Desktop/CEREBRO-BOOT-PURO/memoria_sql.py',
    language: 'python',
    summary: 'Índice SQLite FTS5 zero-custo que substitui embeddings pesados/Ollama para buscar lições, diário e docs Markdown em português.',
    content: `"""
memoria_sql.py - Memoria hibrida (.md + SQLite FTS5) sem IA
Permite que o Roteador de Camada 2 encontre licoes e docs em <10ms.
"""
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "memory" / "memoria_cerebro.db"

def conectar():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH)
    con.execute("""
        CREATE VIRTUAL TABLE IF NOT EXISTS docs_fts USING fts5(
            titulo,
            origem,
            conteudo,
            tags,
            tokenize='unicode61 remove_diacritics 2'
        )
    """)
    return con

def indexar_markdown(titulo: str, origem: str, conteudo: str, tags: str = ""):
    con = conectar()
    con.execute("DELETE FROM docs_fts WHERE origem = ?", (origem,))
    con.execute(
        "INSERT INTO docs_fts (titulo, origem, conteudo, tags) VALUES (?, ?, ?, ?)",
        (titulo, origem, conteudo, tags),
    )
    con.commit()
    con.close()

def buscar(consulta: str, limite: int = 5):
    termos = " OR ".join(t for t in consulta.replace('"', "").split() if len(t) > 1)
    if not termos:
        return []
    con = conectar()
    rows = con.execute(
        """
        SELECT titulo, origem, snippet(docs_fts, 2, '[', ']', '...', 24), bm25(docs_fts)
        FROM docs_fts
        WHERE docs_fts MATCH ?
        ORDER BY bm25(docs_fts)
        LIMIT ?
        """,
        (termos, limite),
    ).fetchall()
    con.close()
    return [
        {"titulo": r[0], "origem": r[1], "trecho": r[2], "score": round(r[3], 3)}
        for r in rows
    ]

if __name__ == "__main__":
    print("Banco FTS5 pronto em:", DB_PATH)
    diario = ROOT / "memory" / "diario_central.md"
    if diario.exists():
        indexar_markdown("Diário Central", "memory/diario_central.md", diario.read_text(encoding="utf-8"), "diario notas")
        print("Diário indexado com sucesso.")
`,
  },
  {
    id: 'busca_limpa',
    filename: 'busca_limpa.py',
    pathHint: 'C:/Users/Ricardo S/Desktop/CEREBRO-BOOT-PURO/plugins/busca_limpa.py',
    language: 'python',
    summary: 'Remove scripts, estilos, anúncios, menus e tracking HTML de páginas confiáveis antes de salvar Markdown limpo e indexar no SQLite.',
    content: `"""
plugins/busca_limpa.py - Sanitizador HTML -> Markdown limpo
Remove lixo de buscadores, cookies, menus e parametros utm_*.
"""
import re
from html.parser import HTMLParser
from urllib.parse import urlparse, parse_qsl, urlencode, urlunparse

IGNORAR_TAGS = {"script", "style", "nav", "header", "footer", "aside", "noscript", "iframe", "svg"}

class _ExtratorLimpo(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ignorar_nivel = 0
        self.linhas = []

    def handle_starttag(self, tag, attrs):
        if tag in IGNORAR_TAGS:
            self.ignorar_nivel += 1
        elif self.ignorar_nivel == 0 and tag in {"h1", "h2", "h3"}:
            self.linhas.append("\\n" + ("#" * int(tag[1])) + " ")
        elif self.ignorar_nivel == 0 and tag == "li":
            self.linhas.append("\\n- ")
        elif self.ignorar_nivel == 0 and tag in {"p", "br"}:
            self.linhas.append("\\n")

    def handle_endtag(self, tag):
        if tag in IGNORAR_TAGS and self.ignorar_nivel > 0:
            self.ignorar_nivel -= 1

    def handle_data(self, data):
        if self.ignorar_nivel == 0:
            txt = " ".join(data.split())
            if txt:
                self.linhas.append(txt + " ")

def limpar_url(url: str) -> str:
    p = urlparse(url)
    params = [(k, v) for k, v in parse_qsl(p.query) if not k.startswith("utm_") and k not in {"ref", "fbclid", "gclid"}]
    return urlunparse((p.scheme, p.netloc, p.path, p.params, urlencode(params), ""))

def html_para_markdown_limpo(html: str) -> str:
    parser = _ExtratorLimpo()
    parser.feed(html)
    texto = "".join(parser.linhas)
    texto = re.sub(r"\\n{3,}", "\\n\\n", texto)
    return texto.strip()
`,
  },
  {
    id: 'instalar_agentes',
    filename: 'verificar_e_integrar.ps1',
    pathHint: 'C:/Users/Ricardo S/Desktop/CEREBRO-BOOT-PURO/scripts/verificar_e_integrar.ps1',
    language: 'powershell',
    summary: 'Script PowerShell seguro (somente diagnóstico primeiro) que checa Hermes, OpenClaw, Playwright, n8n, Node/pnpm e plugins sem matar o Lumos (5005).',
    content: `# verificar_e_integrar.ps1
# Diagnostico seguro do ambiente CEREBRO-BOOT-PURO
# NUNCA toca em .env, tokens ou mata o processo da porta 5005 (Lumos).

$Projeto = "C:\\Users\\Ricardo S\\Desktop\\CEREBRO-BOOT-PURO"
Write-Host "=== Diagnostico do Cerebro ===" -ForegroundColor Cyan

foreach ($cmd in @("python", "node", "pnpm", "hermes", "openclaw", "n8n", "git")) {
    $found = Get-Command $cmd -ErrorAction SilentlyContinue
    if ($found) {
        Write-Host "[VERDE] $cmd encontrado: $($found.Source)" -ForegroundColor Green
    } else {
        Write-Host "[PENDENTE] $cmd nao encontrado no PATH" -ForegroundColor Yellow
    }
}

$lumos = Get-NetTCPConnection -LocalPort 5005 -ErrorAction SilentlyContinue
if ($lumos) {
    Write-Host "[PROTEGIDO] Lumos ativo na porta 5005 (apenas leitura)." -ForegroundColor Green
} else {
    Write-Host "[INFO] Lumos nao detectado na porta 5005 neste momento." -ForegroundColor DarkGray
}

$api = Get-NetTCPConnection -LocalPort 5010 -ErrorAction SilentlyContinue
if ($api) {
    Write-Host "[VERDE] API Local 5010 em execucao." -ForegroundColor Green
} else {
    Write-Host "[INFO] API 5010 desligada. Inicie com: python $Projeto\\api_5010.py" -ForegroundColor Yellow
}

foreach ($plugin in @("omc", "claudemem", "claudefire", "findskills", "busca_limpa.py")) {
    $p = Join-Path "$Projeto\\plugins" $plugin
    if (Test-Path $p) {
        Write-Host "[VERDE] Plugin presente: $plugin" -ForegroundColor Green
    } else {
        Write-Host "[PENDENTE] Plugin ausente em plugins\\$plugin" -ForegroundColor Yellow
    }
}
`,
  },
  {
    id: 'adaptador_universal',
    filename: 'adaptador_universal.py',
    pathHint: 'C:/Users/Ricardo S/Desktop/CEREBRO-BOOT-PURO/plugins/adaptador_universal.py',
    language: 'python',
    summary: 'Ponte universal JSON para acoplar Lumos (5005), OpenUltron e OpenJarvis ao mesmo Cérebro, RAG em Markdown e travas de segurança.',
    content: `"""
plugins/adaptador_universal.py
Permite que Lumos (5005), OpenUltron, OpenJarvis ou n8n consultem
o CEREBRO-BOOT-PURO via HTTP local (127.0.0.1:5010) sem duplicar memoria.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IDENTIDADE_PATH = ROOT / "memory" / "CEREBRO_IDENTIDADE.md"
ROTINAS_PATH = ROOT / "memory" / "rotinas.json"

def resumo_universal() -> dict:
    rotinas = []
    if ROTINAS_PATH.exists():
        try:
            rotinas = json.loads(ROTINAS_PATH.read_text(encoding="utf-8"))
        except Exception:
            rotinas = []
    provadas = [r["id"] for r in rotinas if r.get("prova") == "passado"]
    pendentes = [r["id"] for r in rotinas if r.get("prova") != "passado"]
    identidade = IDENTIDADE_PATH.read_text(encoding="utf-8")[:600] if IDENTIDADE_PATH.exists() else "Identidade padrao nao encontrada."
    return {
        "cerebro": "CEREBRO-BOOT-PURO",
        "clientes_compativeis": ["Lumos (porta 5005)", "OpenUltron", "OpenJarvis", "Hermes", "OpenClaw", "n8n"],
        "endpoints": {
            "status": "GET http://127.0.0.1:5010/api/health",
            "rotinas": "GET http://127.0.0.1:5010/api/rotinas",
            "universal": "GET http://127.0.0.1:5010/api/universal",
        },
        "rotinas_provadas": provadas,
        "rotinas_pendentes": pendentes,
        "trecho_identidade_md": identidade,
        "seguranca": "Nunca executa codigo ou altera arquivo sem aprovacao [s/N] e backup em backups/.",
    }

if __name__ == "__main__":
    print(json.dumps(resumo_universal(), ensure_ascii=False, indent=2))
`,
  },
];

