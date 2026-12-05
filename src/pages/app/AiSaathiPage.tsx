import React, { useState } from 'react';
import { Send, Trash2, Sparkles, Info, Loader2 } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';
import { useCalculations } from '../../hooks/useCalculations';
import { mockAiSaathiService } from '../../services/mockAiSaathiService';

const SUGGESTED_QUESTIONS = [
  'Can my harvest support my dream?',
  'How much more can I spend?',
  'What happens if the selling price decreases?',
  'Will my payment arrive before my deadline?',
];

export const AiSaathiPage: React.FC = () => {
  const { dataset, primaryGoal, calculations } = useCalculations();
  const addChatMessage = useAppStore((s) => s.addChatMessage);
  const clearChatMessages = useAppStore((s) => s.clearChatMessages);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError('');
    setInput('');
    addChatMessage({ role: 'user', content: trimmed });
    setLoading(true);

    try {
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
      });
    } catch {
      setError('Unable to generate a preview response. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="flex flex-col space-y-5">
      <PageMeta title="AI Saathi — FasalSapna" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold text-ink sm:text-3xl">AI Saathi</h1>
            <span className="rounded bg-sage px-2.5 py-0.5 text-xs font-semibold text-forest">
              Preview Mode
            </span>
          </div>
          <p className="mt-1 text-base text-ink-secondary">
            Ask questions about your harvest plan, expenses, and personal deadlines.
          </p>
        </div>

        {dataset.chatMessages.length > 0 && (
          <button
            type="button"
            onClick={clearChatMessages}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-border bg-white px-3.5 py-2 text-xs font-semibold text-ink-secondary hover:bg-cream"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Conversation
          </button>
        )}
      </div>

      {/* Honest Frontend Prototype Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-white p-3.5 text-xs leading-relaxed text-ink-secondary">
        <Info className="h-4 w-4 shrink-0 text-forest mt-0.5" />
        <span>
          <strong>Frontend Preview Notice:</strong> AI Saathi is currently powered by a local
          deterministic calculation service using your own farm numbers. Live Gemini AI backend
          integration will be connected in the next phase.
        </span>
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            disabled={loading}
            className="min-h-[42px] rounded-md border border-border bg-white px-3.5 py-2 text-xs font-semibold text-forest hover:border-forest hover:bg-sage/40 transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Area */}
      <div className="flex min-h-[340px] flex-col justify-between rounded-xl border border-border bg-white p-4 sm:p-6">
        <div className="space-y-4 overflow-y-auto max-h-[440px] pr-1">
          {/* Welcome Message */}
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="max-w-[85%] rounded-lg border border-border bg-cream/60 p-3.5 text-sm leading-relaxed text-ink">
              <p>
                Namaste <strong>{dataset.profile.name || 'Farmer'}</strong>! I am your AI Saathi
                planning preview. I can explain how your{' '}
                <strong>{dataset.farmPlan.crop}</strong> plan, Digital Khata expenses, and market
                price changes affect your personal goals. Choose a question above or type your own.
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
                    ? 'bg-forest text-white'
                    : 'border border-border bg-cream/60 text-ink'
                }`}
              >
                {msg.isMockPreview && (
                  <span className="mb-1.5 inline-block rounded bg-sage px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-forest">
                    Calculated Preview Response
                  </span>
                )}
                <p>{msg.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <Loader2 className="h-4 w-4 animate-spin text-forest" />
              <span>Calculating planning guidance...</span>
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
            className="flex-1 min-h-[48px] rounded-md border border-border bg-cream/40 px-4 text-base text-ink focus:border-forest focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-forest px-5 text-sm font-semibold text-white hover:bg-forest-deep disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
