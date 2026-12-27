import React, { useState, useEffect } from 'react';
import { Copy, Check, Download, FileCode2 } from 'lucide-react';
import { LOCAL_SCRIPT_FILES } from '../data/initialData';
import {
  downloadTextFile,
  generateHtmlTemplate,
  generateN8nWorkflowJson,
  generatePythonScript,
} from '../utils/routerEngine';
import { HelpTooltip } from './HelpTooltip';

type BenchTab = 'pacote' | 'html' | 'n8n' | 'python';

interface WorkbenchViewProps {
  initialHtmlKind?: 'relogio' | 'contador' | 'checklist';
  onLogSuccess: (title: string, detail: string) => void;
}

export function WorkbenchView({ initialHtmlKind, onLogSuccess }: WorkbenchViewProps) {
  const [tab, setTab] = useState<BenchTab>(initialHtmlKind ? 'html' : 'pacote');
  const [selectedFileId, setSelectedFileId] = useState<string>(LOCAL_SCRIPT_FILES[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [htmlKind, setHtmlKind] = useState<'relogio' | 'contador' | 'checklist'>(initialHtmlKind || 'relogio');
  const [htmlTitle, setHtmlTitle] = useState('');

  const [n8nName, setN8nName] = useState('Cérebro — Roteador e Busca Limpa');
  const [n8nEndpoint, setN8nEndpoint] = useState('http://127.0.0.1:5010');

  const [pyName, setPyName] = useState('limpar_pasta_downloads');
  const [pyPurpose, setPyPurpose] = useState('Organizar arquivos e gerar backup antes de mover');

  useEffect(() => {
    if (initialHtmlKind) {
      setTab('html');
      setHtmlKind(initialHtmlKind);
    }
  }, [initialHtmlKind]);

  const selectedFile =
    LOCAL_SCRIPT_FILES.find((f) => f.id === selectedFileId) || LOCAL_SCRIPT_FILES[0];

  const htmlCode = generateHtmlTemplate(htmlKind, htmlTitle);
  const n8nCode = generateN8nWorkflowJson(n8nName, n8nEndpoint);
  const pyCode = generatePythonScript(pyName, pyPurpose);

  const copyCode = async (key: string, text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    onLogSuccess(`Copiado: ${label}`, 'Conteúdo pronto para revisão e colagem no seu projeto.');
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Bancada IDE, HTML e n8n</h1>
        <p className="mt-1 text-sm text-slate-600">
          Gere páginas HTML autocontidas, scripts Python seguros com backup, fluxos n8n em JSON e baixe a ponte local para o seu PC.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/60 rounded-lg w-fit">
        {(
          [
            ['pacote', 'Pacote Local (Python / PS1)'],
            ['html', 'HTML Offline'],
            ['n8n', 'Fluxo n8n (JSON)'],
            ['python', 'Gerador Script Python'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'pacote' && (
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {LOCAL_SCRIPT_FILES.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => setSelectedFileId(file.id)}
                className={`w-full text-left p-4 transition-colors ${
                  selectedFile.id === file.id ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileCode2 className="w-4 h-4 text-blue-700 shrink-0" />
                  <span className="font-mono text-sm font-semibold text-slate-900">{file.filename}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{file.summary}</p>
                <p className="text-[11px] font-mono text-slate-400 mt-1.5 truncate">{file.pathHint}</p>
              </button>
            ))}
          </div>

          <div className="xl:col-span-3 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h2 className="font-mono text-sm font-semibold text-slate-900">{selectedFile.filename}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{selectedFile.pathHint}</p>
              </div>
              <div className="flex items-center gap-2">
                <HelpTooltip text="Copia o código completo para colar no VS Code ou Bloco de Notas.">
                  <button
                    type="button"
                    onClick={() => copyCode(selectedFile.id, selectedFile.content, selectedFile.filename)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200"
                  >
                    {copiedKey === selectedFile.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === selectedFile.id ? 'Copiado' : 'Copiar'}
                  </button>
                </HelpTooltip>
                <HelpTooltip text="Baixa o arquivo pronto para salvar dentro de CEREBRO-BOOT-PURO.">
                  <button
                    type="button"
                    onClick={() => {
                      downloadTextFile(selectedFile.filename, selectedFile.content);
                      onLogSuccess(`Arquivo baixado: ${selectedFile.filename}`, `Salvar em ${selectedFile.pathHint}`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Baixar arquivo
                  </button>
                </HelpTooltip>
              </div>
            </div>
            <pre className="p-4 rounded-lg bg-[#0F172A] text-slate-100 text-xs overflow-auto max-h-[520px] leading-relaxed">
              {selectedFile.content}
            </pre>
          </div>
        </div>
      )}

      {tab === 'html' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              {(['relogio', 'contador', 'checklist'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setHtmlKind(k)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    htmlKind === k ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {k === 'relogio' ? 'Relógio' : k === 'contador' ? 'Contador regressivo' : 'Checklist offline'}
                </button>
              ))}
            </div>
            <input
              value={htmlTitle}
              onChange={(e) => setHtmlTitle(e.target.value)}
              placeholder="Título personalizado (opcional)..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <pre className="p-3.5 rounded-lg bg-[#0F172A] text-slate-100 text-xs overflow-auto max-h-[340px] leading-relaxed">
              {htmlCode}
            </pre>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => copyCode('html', htmlCode, `${htmlKind}.html`)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200"
              >
                {copiedKey === 'html' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'html' ? 'Copiado' : 'Copiar HTML'}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadTextFile(`${htmlKind}.html`, htmlCode, 'text/html;charset=utf-8');
                  onLogSuccess(`Template HTML baixado: ${htmlKind}.html`, 'Pronto para salvar em paginas/ sem depender de internet.');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800"
              >
                <Download className="w-3.5 h-3.5" />
                Baixar .html
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[420px]">
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              Pré-visualização offline (sandbox isolado)
            </div>
            <iframe
              title="Pré-visualização do template HTML"
              srcDoc={htmlCode}
              sandbox="allow-scripts"
              className="flex-1 w-full bg-white"
            />
          </div>
        </div>
      )}

      {tab === 'n8n' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nome do fluxo no n8n</label>
              <input
                value={n8nName}
                onChange={(e) => setN8nName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Endpoint local do Cérebro</label>
              <input
                value={n8nEndpoint}
                onChange={(e) => setN8nEndpoint(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>
          <pre className="p-4 rounded-lg bg-[#0F172A] text-slate-100 text-xs overflow-auto max-h-[400px] leading-relaxed">
            {n8nCode}
          </pre>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => copyCode('n8n', n8nCode, 'workflow-n8n.json')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200"
            >
              {copiedKey === 'n8n' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'n8n' ? 'Copiado' : 'Copiar JSON'}
            </button>
            <button
              type="button"
              onClick={() => {
                downloadTextFile('cerebro_workflow_n8n.json', n8nCode, 'application/json');
                onLogSuccess('Fluxo n8n exportado', 'Importe cerebro_workflow_n8n.json dentro do n8n (Workflows -> Import from File).');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800"
            >
              <Download className="w-3.5 h-3.5" />
              Baixar .json
            </button>
          </div>
        </div>
      )}

      {tab === 'python' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nome do script (sem .py)</label>
              <input
                value={pyName}
                onChange={(e) => setPyName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Finalidade</label>
              <input
                value={pyPurpose}
                onChange={(e) => setPyPurpose(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>
          <pre className="p-4 rounded-lg bg-[#0F172A] text-slate-100 text-xs overflow-auto max-h-[400px] leading-relaxed">
            {pyCode}
          </pre>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => copyCode('py', pyCode, `${pyName}.py`)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200"
            >
              {copiedKey === 'py' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'py' ? 'Copiado' : 'Copiar script'}
            </button>
            <button
              type="button"
              onClick={() => {
                const file = `${pyName.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase() || 'nova_rotina'}.py`;
                downloadTextFile(file, pyCode);
                onLogSuccess(`Script Python gerado: ${file}`, 'Inclui criar_backup() e confirmação [s/N] antes de rodar.');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800"
            >
              <Download className="w-3.5 h-3.5" />
              Baixar .py
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
