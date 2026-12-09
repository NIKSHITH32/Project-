import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Send, Sparkles } from 'lucide-react';
import { CAREER_GRAPH } from '../data/careerGraph';
import { ChatMessage } from '../types/career';

interface CompanionPanelProps {
  messages: ChatMessage[];
  aiConfigured: boolean | null;
  isSending: boolean;
  onSendMessage: (text: string) => void;
  onPickSuggestedNode: (nodeId: string) => void;
  quickOptions: string[];
  mobileCollapsed?: boolean;
  onToggleMobileCollapse?: () => void;
}

export function CompanionPanel({
  messages,
  aiConfigured,
  isSending,
  onSendMessage,
  onPickSuggestedNode,
  quickOptions,
  mobileCollapsed = false,
  onToggleMobileCollapse,
}: CompanionPanelProps) {
  const [input, setInput] = useState('');
  const [imgError, setImgError] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const engineLabel =
    aiConfigured === true
      ? 'Live AI Companion'
      : aiConfigured === false
        ? 'Guided Pathway Mode (AI offline)'
        : 'Checking companion';

  return (
    <aside className="flex flex-col bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 h-full overflow-hidden">
      {/* Companion Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200/80 dark:border-slate-800/80 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {!imgError ? (
            <img
              src="/src/assets/images/companion_explorer_avatar_1796839847723.jpg"
              alt="CareerQuest Owl Compass Guide"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800 flex items-center justify-center text-cyan-700 dark:text-cyan-300 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate font-display">
              Career Companion
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {engineLabel}
            </p>
          </div>
        </div>

        {onToggleMobileCollapse && (
          <button
            type="button"
            onClick={onToggleMobileCollapse}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            aria-expanded={!mobileCollapsed}
          >
            <span>{mobileCollapsed ? 'Chat' : 'Hide'}</span>
            {mobileCollapsed ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Collapsible Body on Mobile */}
      <div className={`${mobileCollapsed ? 'hidden lg:flex' : 'flex'} flex-col flex-1 min-h-0`}>
        {/* Conversation Feed */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white dark:bg-cyan-600 dark:text-white rounded-br-sm'
                    : 'bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
              </div>

              {msg.role === 'assistant' &&
                msg.suggestedNodeIds &&
                msg.suggestedNodeIds.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {msg.suggestedNodeIds.map((nid) => {
                      const n = CAREER_GRAPH[nid];
                      if (!n) return null;
                      return (
                        <button
                          key={nid}
                          type="button"
                          onClick={() => onPickSuggestedNode(nid)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full border border-cyan-200 dark:border-cyan-800 bg-cyan-50/70 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-200 hover:bg-cyan-600 hover:text-white hover:border-cyan-600 transition-colors"
                        >
                          <span>{n.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
            </div>
          ))}

          {isSending && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>Thinking about your next paths...</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Live Context Quick Options */}
        {quickOptions.length > 0 && (
          <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800/70 bg-slate-50/60 dark:bg-slate-950/40 shrink-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Quick jump on map
            </div>
            <div className="flex flex-wrap gap-1.5">
              {quickOptions.slice(0, 5).map((nid) => {
                const n = CAREER_GRAPH[nid];
                if (!n) return null;
                return (
                  <button
                    key={nid}
                    type="button"
                    onClick={() => onPickSuggestedNode(nid)}
                    className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-cyan-500 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors"
                  >
                    {n.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Chat Input */}
        <form
          onSubmit={handleSubmit}
          className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about courses, exams, or jobs..."
              className="flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send question"
              className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-slate-900 dark:bg-cyan-600 text-white hover:bg-slate-800 dark:hover:bg-cyan-500 disabled:opacity-40 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </aside>
  );
}
