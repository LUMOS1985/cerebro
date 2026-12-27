import React, { useState, useRef, useEffect } from 'react';
import { Send, Check, X, AlertTriangle, Trash2, BookOpenCheck } from 'lucide-react';
import { ChatMessage } from '../types/brain';
import { HelpTooltip } from './HelpTooltip';

interface ChatRouterViewProps {
  messages: ChatMessage[];
  onSend: (text: string) => void;
  onApprove: (messageId: string) => void;
  onReject: (messageId: string) => void;
  onClear: () => void;
  onBootLearn: () => void;
}

const EXAMPLE_PROMPTS = [
  { text: 'o que você é?', tip: 'Lê CEREBRO_IDENTIDADE.md e explica a personalidade do Cérebro.' },
  { text: 'o que está acontecendo com você?', tip: 'Mostra raio-X ao vivo de agentes, rotinas, falhas e como resolver.' },
  { text: 'como está a integração com o hermes?', tip: 'Verifica o estado real do Hermes e sugere como ligar.' },
  { text: 'o que você pode gerar e executar?', tip: 'Lista os motores internos e externos acopláveis.' },
  { text: 'o que você aprendeu de novo?', tip: 'Resumo de lições, docs RAG limpas e rotinas pendentes.' },
  { text: 'como usar no lumos, openultron ou openjarvis?', tip: 'Explica a ponte universal em 127.0.0.1:5010.' },
  { text: 'ele foi embora', tip: 'Prova que o gatilho "oi" não colide dentro de "foi".' },
  { text: 'anota que vou testar api_5010.py', tip: 'Aciona gravação com backup e pede [s/N].' },
];

export function ChatRouterView({
  messages,
  onSend,
  onApprove,
  onReject,
  onClear,
  onBootLearn,
}: ChatRouterViewProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSend(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-11rem)] min-h-[540px] max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Chat e Roteador em 3 Camadas</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pergunte sobre o próprio Cérebro, status de cada agente, o que ele aprendeu ou mande comandos com aprovação segura.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <HelpTooltip text="Faz o Cérebro revisar diário, pesquisas pendentes e docs RAG para consolidar uma nova lição em memory/licoes_pendentes.md (com backup).">
            <button
              type="button"
              onClick={onBootLearn}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpenCheck className="w-3.5 h-3.5" />
              Boot Aprender
            </button>
          </HelpTooltip>
          <HelpTooltip text="Limpa apenas o histórico da tela. Seu diário, docs, identidade e rotinas continuam salvos.">
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpar tela
            </button>
          </HelpTooltip>
        </div>
      </div>

      {/* Quick examples */}
      <div className="flex flex-wrap gap-1.5 pb-4">
        {EXAMPLE_PROMPTS.map((item) => (
          <HelpTooltip key={item.text} text={item.tip} position="bottom">
            <button
              type="button"
              onClick={() => onSend(item.text)}
              className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors whitespace-nowrap"
            >
              {item.text}
            </button>
          </HelpTooltip>
        ))}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-800'
              }`}
            >
              {msg.role === 'brain' && msg.tierLabel && (
                <p className="text-xs font-medium text-slate-500 mb-1.5 flex flex-wrap items-center gap-x-2">
                  <span className="font-semibold text-blue-700">{msg.tierLabel}</span>
                  {msg.matchedId && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{msg.matchedId}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{msg.timestamp.slice(11)}</span>
                </p>
              )}

              <p className="whitespace-pre-wrap">{msg.text}</p>

              {msg.collisionWarning && (
                <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                  <span>{msg.collisionWarning}</span>
                </div>
              )}

              {msg.evidenceSources && msg.evidenceSources.length > 0 && (
                <p className="mt-2 text-xs text-slate-500">
                  Fontes: {msg.evidenceSources.join(' · ')}
                </p>
              )}

              {msg.requiresApproval && msg.pendingAction && (
                <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap items-center gap-2">
                  {msg.approved === null || msg.approved === undefined ? (
                    <>
                      <HelpTooltip text="Executa esta etapa segura (com backup automático quando altera memória/rotinas).">
                        <button
                          type="button"
                          onClick={() => onApprove(msg.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          [s] {msg.pendingAction.label}
                        </button>
                      </HelpTooltip>
                      <HelpTooltip text="Cancela sem gravar nem executar nada.">
                        <button
                          type="button"
                          onClick={() => onReject(msg.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          [N] Recusar
                        </button>
                      </HelpTooltip>
                    </>
                  ) : msg.approved ? (
                    <span className="text-xs font-semibold text-green-700">
                      Aprovado e processado pelo Cérebro.
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-500">
                      Cancelado pelo usuário — nenhuma alteração foi feita.
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Input bar */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digite um comando, dúvida técnica ou nota (ex.: anota que preciso revisar n8n)..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
        />
        <HelpTooltip text="Envia a frase para o Roteador em 3 Camadas e registra o resultado em Atividades.">
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            Enviar
          </button>
        </HelpTooltip>
      </form>
    </div>
  );
}
