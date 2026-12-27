import React, { useState } from 'react';
import { Filter, Search, Save, ExternalLink, Copy, Check } from 'lucide-react';
import { CleanDoc } from '../types/brain';
import { MESSY_HTML_SAMPLE, TRUSTED_SOURCES } from '../data/initialData';
import { cleanHtmlToMarkdown } from '../utils/routerEngine';
import { HelpTooltip } from './HelpTooltip';

interface CleanSearchViewProps {
  docs: CleanDoc[];
  onSaveDoc: (doc: Omit<CleanDoc, 'id' | 'savedAt'>) => void;
}

export function CleanSearchView({ docs, onSaveDoc }: CleanSearchViewProps) {
  const [rawHtml, setRawHtml] = useState('');
  const [sourceUrl, setSourceUrl] = useState('https://www.sqlite.org/fts5.html');
  const [tagsInput, setTagsInput] = useState('sqlite, fts5, memoria, python');
  const [cleaned, setCleaned] = useState<ReturnType<typeof cleanHtmlToMarkdown> | null>(null);
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const handleLoadSample = () => {
    setRawHtml(MESSY_HTML_SAMPLE);
    setSourceUrl('https://www.sqlite.org/fts5.html');
    setTagsInput('sqlite, fts5, memoria, offline, ollama');
    setCleaned(cleanHtmlToMarkdown(MESSY_HTML_SAMPLE));
  };

  const handleClean = () => {
    if (!rawHtml.trim()) return;
    setCleaned(cleanHtmlToMarkdown(rawHtml));
  };

  const handleSave = () => {
    if (!cleaned) return;
    let domain = 'fonte.local';
    try {
      domain = new URL(sourceUrl).hostname.replace(/^www\./, '');
    } catch {
      domain = 'fonte.local';
    }
    onSaveDoc({
      title: cleaned.title,
      sourceUrl: sourceUrl || 'https://fonte.local',
      domain,
      cleanMarkdown: cleaned.markdown,
      originalBytes: cleaned.originalBytes,
      cleanBytes: cleaned.cleanBytes,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    });
  };

  const filteredDocs = docs.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${d.title} ${d.domain} ${d.tags.join(' ')} ${d.cleanMarkdown}`.toLowerCase().includes(q);
  });

  const reductionPct =
    cleaned && cleaned.originalBytes > 0
      ? Math.max(0, Math.round(((cleaned.originalBytes - cleaned.cleanBytes) / cleaned.originalBytes) * 100))
      : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Busca Limpa e Biblioteca de Docs</h1>
        <p className="mt-1 text-sm text-slate-600 max-w-3xl">
          Cole HTML bruto de resultados de busca ou documentação. O limpador remove scripts, estilos, menus,
          anúncios e parâmetros <code className="text-xs bg-slate-200/70 px-1.5 py-0.5 rounded">utm_*</code>, devolvendo Markdown puro que a Camada 2 consulta na hora.
        </p>
      </div>

      {/* Trusted sources */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-base font-semibold text-slate-900">Fontes confiáveis recomendadas</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Pesquise direto em documentação oficial para evitar lixo de SEO e conteúdo duvidoso.
        </p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TRUSTED_SOURCES.map((src) => (
            <a
              key={src.domain}
              href={src.queryUrl + encodeURIComponent(query || 'python sqlite fts5')}
              target="_blank"
              rel="noreferrer"
              className="group flex items-start justify-between gap-2 p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">{src.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{src.focus}</p>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700 shrink-0 mt-1" />
            </a>
          ))}
        </div>
      </section>

      {/* HTML -> Markdown Scrubber */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">1. HTML bruto com lixo</h2>
            <HelpTooltip text="Carrega um exemplo real cheio de scripts, anúncios, menus e tracking tipo DuckDuckGo.">
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                Carregar exemplo sujo
              </button>
            </HelpTooltip>
          </div>
          <input
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="URL da fonte confiável..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
          <textarea
            value={rawHtml}
            onChange={(e) => setRawHtml(e.target.value)}
            rows={10}
            placeholder="Cole aqui o código HTML de uma página ou resultado de busca..."
            className="flex-1 w-full px-3 py-2.5 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
          <div className="flex items-center justify-between gap-3">
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="tags separadas por vírgula"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
            <HelpTooltip text="Remove scripts, anúncios, cookies, menus e devolve apenas o texto útil em Markdown.">
              <button
                type="button"
                onClick={handleClean}
                disabled={!rawHtml.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
              >
                <Filter className="w-3.5 h-3.5" />
                Limpar HTML
              </button>
            </HelpTooltip>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">2. Markdown limpo</h2>
            {cleaned && (
              <span className="text-xs font-mono tabular-nums text-green-700 font-medium">
                -{reductionPct}% de lixo ({cleaned.originalBytes} B → {cleaned.cleanBytes} B)
              </span>
            )}
          </div>

          {cleaned ? (
            <>
              <p className="text-xs text-slate-500">
                Removido: {cleaned.removedItems.join(' · ') || 'nenhum bloco extra detectado'}
              </p>
              <pre className="flex-1 min-h-[210px] max-h-[300px] overflow-auto p-3.5 rounded-lg bg-[#0F172A] text-slate-100 text-xs leading-relaxed whitespace-pre-wrap">
                {cleaned.markdown}
              </pre>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(cleaned.markdown);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 text-slate-800 hover:bg-slate-200"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copiado' : 'Copiar MD'}
                </button>
                <HelpTooltip text="Salva este Markdown limpo na memória do Cérebro para o Chat (Camada 2) responder na hora.">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-green-600 text-white hover:bg-green-700"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Salvar na Memória
                  </button>
                </HelpTooltip>
              </div>
            </>
          ) : (
            <div className="flex-1 min-h-[240px] flex items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Clique em <strong>Carregar exemplo sujo</strong> ou cole um HTML ao lado e pressione <strong>Limpar HTML</strong>.
            </div>
          )}
        </div>
      </section>

      {/* Searchable Library */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Biblioteca local indexada ({filteredDocs.length})</h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar na biblioteca limpa..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredDocs.map((doc) => (
            <article key={doc.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{doc.title}</h3>
                <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                  {doc.domain} · {doc.savedAt} · {doc.cleanBytes} B
                </p>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed line-clamp-4 whitespace-pre-wrap">
                  {doc.cleanMarkdown}
                </p>
              </div>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                Tags: {doc.tags.join(' · ')}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
