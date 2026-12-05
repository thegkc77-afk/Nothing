import React, { useState } from 'react';
import { Send, Trash2, Sparkles, Info, Loader2, RefreshCw } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';
import { useCalculations } from '../../hooks/useCalculations';
import { mockAiSaathiService } from '../../services/mockAiSaathiService';
import { aiService } from '../../services/plannerService';
import { useBackendSync } from '../../hooks/useBackendSync';

const SUGGESTED_QUESTIONS = [
  'Can my harvest support my dream?',
  'How much more can I spend?',
  'What happens if the selling price decreases?',
  'Will my payment arrive before my deadline?',
];

export const AiSaathiPage: React.FC = () => {
  const { dataset, primaryGoal, calculations } = useCalculations();
  const sessionMode = useAppStore((s) => s.sessionMode);
  const addChatMessage = useAppStore((s) => s.addChatMessage);
  const clearChatMessages = useAppStore((s) => s.clearChatMessages);
  const { refreshDashboard } = useBackendSync();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState(false);
  const [error, setError] = useState('');

  const latestPlan = dataset.latestAIPlan as
    | {
        summary?: string;
        riskLevel?: string;
        observations?: string[];
        recommendedActions?: string[];
        deadlineInsight?: string;
        source?: string;
      }
    | null
    | undefined;

  const handleGeneratePlan = async () => {
    if (sessionMode !== 'user' || planLoading) return;
    setError('');
    setPlanLoading(true);
    try {
      await aiService.generatePlan(dataset.activeSeasonId, true);
      await refreshDashboard();
    } catch {
      setError('Unable to generate AI plan right now. Please check your connection.');
    } finally {
      setPlanLoading(false);
    }
  };

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError('');
    setInput('');
    addChatMessage({ role: 'user', content: trimmed });
    setLoading(true);

    try {
      if (sessionMode === 'user') {
        const response = await aiService.chat(trimmed, dataset.activeSeasonId);
        addChatMessage({
          role: 'assistant',
          content: response.answer,
          isMockPreview: false,
          source: response.source,
        });
      } else {
        const response = await mockAiSaathiService.askQuestion(trimmed, {
          profile: dataset.profile,
          farmPlan: dataset.farmPlan,
          primaryGoal,
          expenses: dataset.expenses,
          buyerOffers: dataset.buyerOffers,
          calculations,
        });
        addChatMessage({
          role: 'assistant',
          content: response.answer,
          isMockPreview: response.isMockPreview,
          source: 'demo-preview',
        });
      }
    } catch {
      setError('Unable to reach AI Saathi right now. Please try again when online.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="flex flex-col space-y-5 font-sans">
      <PageMeta title="AI Saathi — FasalSapna" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-charcoal sm:text-3xl">
              AI Saathi
            </h1>
            <span className="rounded border border-border bg-white px-2.5 py-0.5 text-xs font-semibold text-forest">
              {sessionMode === 'user' ? 'Context-Aware Assistant' : 'Demo Preview'}
            </span>
          </div>
          <p className="mt-1 text-base text-muted">
            Ask questions about your harvest plan, expenses, and personal deadlines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sessionMode === 'user' && (
            <button
              type="button"
              onClick={handleGeneratePlan}
              disabled={planLoading}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md bg-darkforest px-4 py-2 text-xs font-semibold text-ivory hover:bg-forest disabled:opacity-60"
            >
              {planLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>{planLoading ? 'Generating Plan...' : 'Generate Structured Plan'}</span>
            </button>
          )}
          {dataset.chatMessages.length > 0 && (
            <button
              type="button"
              onClick={clearChatMessages}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-border bg-white px-3.5 py-2 text-xs font-semibold text-muted hover:text-charcoal"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Conversation
            </button>
          )}
        </div>
      </div>

      {/* Source & Context Transparency Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-white p-4 text-xs leading-relaxed text-muted">
        <Info className="h-4 w-4 shrink-0 text-forest mt-0.5" />
        <span>
          {sessionMode === 'user'
            ? 'AI Saathi uses your actual farm season, Digital Khata expenses, and deadline calculations as verified context. Responses are labelled with their exact source (Gemini AI or Calculation Engine fallback).'
            : 'Demo Mode uses local deterministic calculation previews. Sign in with an account for full backend & Gemini AI integration.'}
        </span>
      </div>

      {/* Latest Cached / Generated Structured AI Plan */}
      {sessionMode === 'user' && latestPlan && (
        <div className="rounded-xl border border-border bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <span className="text-sm font-bold text-charcoal">Latest Livelihood Plan</span>
            <span className="rounded bg-sage px-2.5 py-0.5 text-[11px] font-semibold text-forest">
              Source: {latestPlan.source === 'gemini' ? 'Gemini AI' : 'Calculation Engine'} • Risk:{' '}
              {latestPlan.riskLevel || 'unknown'}
            </span>
          </div>
          <p className="text-sm text-charcoal leading-relaxed">{latestPlan.summary}</p>
          {latestPlan.deadlineInsight && (
            <p className="text-xs font-medium text-status-warning">{latestPlan.deadlineInsight}</p>
          )}
          {Array.isArray(latestPlan.recommendedActions) &&
            latestPlan.recommendedActions.length > 0 && (
              <ul className="space-y-1 text-xs text-muted">
                {latestPlan.recommendedActions.map((act, i) => (
                  <li key={i}>• {act}</li>
                ))}
              </ul>
            )}
        </div>
      )}

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            disabled={loading}
            className="min-h-[42px] rounded-md border border-border bg-white px-3.5 py-2 text-xs font-semibold text-forest hover:border-forest transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Area */}
      <div className="flex min-h-[340px] flex-col justify-between rounded-xl border border-border bg-white p-4 sm:p-6">
        <div className="space-y-4 overflow-y-auto max-h-[440px] pr-1">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-darkforest text-ivory">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="max-w-[85%] rounded-lg border border-border bg-ivory/60 p-3.5 text-sm leading-relaxed text-charcoal">
              <p>
                Namaste <strong>{dataset.profile.name || 'Farmer'}</strong>! Ask me how your{' '}
                <strong>{dataset.farmPlan.crop}</strong> plan, Digital Khata expenses, or market
                price shifts affect your family goals.
              </p>
            </div>
          </div>

          {dataset.chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg p-3.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-darkforest text-ivory'
                    : 'border border-border bg-ivory/60 text-charcoal'
                }`}
              >
                {msg.role === 'assistant' && (
                  <span className="mb-1.5 inline-block rounded bg-sage px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-forest">
                    {msg.source === 'gemini'
                      ? 'Gemini AI'
                      : msg.source === 'calculation-engine'
                      ? 'Calculation Engine Fallback'
                      : 'Calculated Preview Response'}
                  </span>
                )}
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <Loader2 className="h-4 w-4 animate-spin text-forest" />
              <span>Preparing planning response...</span>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-md bg-red-50 p-3 text-xs text-status-error">
              {error}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2 border-t border-border pt-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your harvest, expenses, or deadline..."
            className="flex-1 min-h-[48px] rounded-md border border-border bg-ivory/40 px-4 text-base text-charcoal focus:border-forest focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-darkforest px-5 text-sm font-semibold text-ivory hover:bg-forest disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
