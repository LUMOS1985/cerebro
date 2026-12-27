import React from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { ViewId } from '../types/brain';

interface HelpGuideViewProps {
  onNavigate: (view: ViewId) => void;
}

const REPLACEMENT_MATRIX = [
  {
    task: 'Saudação, status, abrir pasta, anotar no diário',
    oldWay: 'Chamar Ollama ou modelo barato (lento, consome RAM/tokens)',
    newWay: 'Camada 1 — Regra exata com limite de palavra (\\b) em rotinas.json',
    benefit: 'Resposta imediata e zero erro de interpretação',
  },
  {
    task: 'Buscar solução em docs, notas antigas e código salvo',
    oldWay: 'Pedir para o modelo "lembrar" ou gerar embeddings pesados',
    newWay: 'Camada 2 — Markdown limpo + SQLite FTS5 (bm25 + sem acento)',
    benefit: 'Encontra a fonte real em milissegundos, 100% offline',
  },
  {
    task: 'Ler internet sem lixo de DuckDuckGo / SEO / banners',
    oldWay: 'Copiar HTML sujo para dentro do prompt',
    newWay: 'Limpador HTML → Markdown (busca_limpa.py + Playwright)',
    benefit: 'Corta 80–97% do lixo antes de indexar no Cérebro',
  },
  {
    task: 'Criar HTML simples, scripts Python com backup e fluxos n8n',
    oldWay: 'Reescrever do zero toda vez via IA',
    newWay: 'Templates determinísticos na Bancada IDE (paginas/, scripts/)',
    benefit: 'Código previsível e sempre com backup e [s/N]',
  },
  {
    task: 'Problema inédito ou arquitetura nova',
    oldWay: 'Depender da IA para sempre na mesma tarefa',
    newWay: 'Camada 3 — Professor (Hermes CLI) 1 vez → testar → promover para Camada 1',
    benefit: 'Cada problema resolvido vira aprendizado permanente',
  },
];

export function HelpGuideView({ onNavigate }: HelpGuideViewProps) {
  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Guia de Uso e Estratégia Evolutiva</h1>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Aprenda a operar cada área do painel, ligar os agentes locais com segurança e reduzir ao máximo a dependência de Ollama e modelos baratos.
        </p>
      </div>

      {/* How to replace cheap AI / Ollama */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Como substituir IA barata e Ollama na prática</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            O segredo não é tentar fazer regex "imitar" um LLM — é empurrar cada tipo de tarefa para a camada mais barata e confiável possível.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Tarefa</th>
                <th className="py-3 px-4">Jeito antigo</th>
                <th className="py-3 px-4">Jeito Cérebro Evolutivo</th>
                <th className="py-3 px-4">Ganho</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {REPLACEMENT_MATRIX.map((row) => (
                <tr key={row.task} className="align-top">
                  <td className="py-3 px-4 font-semibold text-slate-900">{row.task}</td>
                  <td className="py-3 px-4 text-slate-500">{row.oldWay}</td>
                  <td className="py-3 px-4 font-medium text-blue-800">{row.newWay}</td>
                  <td className="py-3 px-4">{row.benefit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Step-by-step PC connection */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Ligar este painel ao seu PC</h2>
          <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
            <li>Vá em <strong>Bancada IDE → Pacote Local</strong> e baixe <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">api_5010.py</code>, <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">memoria_sql.py</code> e <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">busca_limpa.py</code>.</li>
            <li>Salve dentro de <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">C:/Users/Ricardo S/Desktop/CEREBRO-BOOT-PURO</code>.</li>
            <li>Abra o terminal na pasta e rode <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">python api_5010.py</code>.</li>
            <li>Volte na aba <strong>Agentes</strong> e clique em <strong>Testar todos</strong>. Quando estiver acessível no mesmo host, a bolinha da API 5010 fica verde.</li>
          </ol>
          <button
            type="button"
            onClick={() => onNavigate('workbench')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline pt-1"
          >
            Ir para Bancada IDE
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-slate-700" />
            <h2 className="text-base font-semibold text-slate-900">Travas de segurança preservadas</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
            <li><strong>Porta 5005 (Lumos):</strong> verificada apenas por leitura, nunca encerrada.</li>
            <li><strong>Escopo local:</strong> <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">api_5010.py</code> escuta somente em <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">127.0.0.1</code>.</li>
            <li><strong>Segredos fora do alcance:</strong> nenhum script lê ou altera <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">.env</code>, senhas ou tokens.</li>
            <li><strong>Aprovação [s/N] e backup:</strong> gravações e promoções de rotina sempre criam histórico em <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">backups/</code>.</li>
            <li><strong>Regra de prova real:</strong> somente <code className="text-xs bg-slate-100 px-1 py-0.5 rounded">prova=&quot;passado&quot;</code> entra no Roteador de Camada 1.</li>
          </ul>
        </div>
      </section>

      {/* Button Hover Legend */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-base font-semibold text-slate-900">Dica rápida sobre ajuda nos botões</h2>
        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
          Quase todos os botões deste painel exibem uma explicação ao passar o mouse (hover) ou focar pelo teclado.
          Se quiser entender o que um botão faz antes de clicar — como <strong>Testar todos</strong>, <strong>Promover</strong>, <strong>Limpar HTML</strong> ou <strong>[s] Aprovar</strong> — basta repousar o cursor sobre ele por meio segundo.
        </p>
      </section>
    </div>
  );
}
