import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What is FasalSapna?',
    answer:
      'FasalSapna is an agricultural livelihood planning tool designed for Indian farmers. It connects farm expenses, expected harvest revenue, and household obligations directly with personal family goals like children’s education, home building, or loan repayment.',
  },
  {
    question: 'Who can use FasalSapna?',
    answer:
      'FasalSapna is built primarily for small and marginal farmers—especially in regions like Bihar—who want a simple, respectful tool to track cultivation costs and plan around their family’s financial responsibilities.',
  },
  {
    question: 'Can I use it without internet?',
    answer:
      'Yes. Once loaded, FasalSapna caches its application shell locally as a Progressive Web App (PWA) and stores your farm records, expenses, and goals on your device so financial calculations and record entry continue working offline. Future cloud AI responses will require internet when connected.',
  },
  {
    question: 'Do I need to know my exact harvest income?',
    answer:
      'No. You can start with your best estimate of yield and selling price, and then use the Dream Impact Simulator to see how price or yield changes could affect your family’s goals.',
  },
  {
    question: 'Can I change my personal goal?',
    answer:
      'Yes. In the My Sapna section, you can create new goals, edit target amounts or deadlines, record actual savings separately from projected harvest income, or archive completed goals at any time.',
  },
  {
    question: 'Does FasalSapna guarantee crop profits?',
    answer:
      'No. FasalSapna is a planning and financial awareness tool. It calculates outcomes based on the numbers you enter and helps highlight potential funding gaps or payment timing mismatches early, but market prices and weather remain uncertain.',
  },
  {
    question: 'Is my financial information private?',
    answer:
      'In this frontend phase, all your farm records, expenses, and goals stay locally on your own device in browser storage. No external backend database is connected yet, and you can export or clear your local data anytime from Settings.',
  },
  {
    question: 'Can I try the application without creating an account?',
    answer:
      'Yes. You can click "Explore Live Demo" anywhere on the website to enter a pre-loaded illustrative farm session for Ram Prasad (Patna, Bihar) and test every feature without registering.',
  },
];

export const FaqAccordion: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-white">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-cream/50"
            >
              <span className="font-heading text-base font-semibold text-ink sm:text-lg">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-forest transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 pt-1 text-base leading-relaxed text-ink-secondary">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
