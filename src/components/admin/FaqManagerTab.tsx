import { useMemo, useState, type FormEvent } from 'react';
import type { FaqItem } from '../../data/pharmacyData';

interface FaqManagerTabProps {
  faqs: FaqItem[];
  onSaveFaq: (faq: FaqItem) => void;
  onDeleteFaq: (id: string) => void;
}

export function FaqManagerTab({
  faqs,
  onSaveFaq,
  onDeleteFaq,
}: FaqManagerTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const handleOpenCreate = () => {
    setIsCreating(true);
    setEditingId(null);
    setQuestion('');
    setAnswer('');
  };

  const handleOpenEdit = (faq: FaqItem) => {
    setIsCreating(false);
    setEditingId(faq.id);
    setQuestion(faq.question);
    setAnswer(faq.answer);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    const item: FaqItem = {
      id: editingId ?? `faq-${Date.now()}`,
      question: question.trim(),
      answer: answer.trim(),
    };
    onSaveFaq(item);
    setEditingId(null);
    setIsCreating(false);
    setQuestion('');
    setAnswer('');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-surface border border-outline-light rounded-lg p-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-title-lg text-on-surface">Manage FAQs</h2>
          <p className="font-body text-body-sm text-on-surface-muted">
            Add, edit, or remove frequently asked questions displayed on the live storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary text-on-primary hover:bg-teal-deep px-4 py-2 font-label text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          Add FAQ Item
        </button>
      </div>

      <div className="bg-surface border border-outline-light rounded-lg divide-y divide-outline-light overflow-hidden">
        {faqs.map((faq) => (
          <div key={faq.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1 max-w-2xl">
              <span className="font-title text-title-md text-on-surface">{faq.question}</span>
              <p className="font-body text-body-sm text-on-surface-muted">{faq.answer}</p>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleOpenEdit(faq)}
                className="px-3 py-1.5 rounded-md border border-outline-light bg-surface hover:bg-sand font-label text-label-sm text-primary transition-colors cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDeleteFaq(faq.id)}
                className="px-3 py-1.5 rounded-md border border-outline-light bg-surface hover:bg-error/10 font-label text-label-sm text-error transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {(isCreating || editingId) && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-primary/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0"
            onClick={() => {
              setIsCreating(false);
              setEditingId(null);
            }}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-full max-w-lg bg-surface h-full flex flex-col border-l border-outline-light shadow-xl">
            <div className="px-6 py-4 border-b border-outline-light flex items-center justify-between gap-4">
              <h3 className="font-headline text-title-lg text-on-surface">
                {isCreating ? 'Add FAQ Item' : 'Edit FAQ Item'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingId(null);
                }}
                className="w-9 h-9 rounded-full bg-alabaster hover:bg-sand flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="faq-q" className="font-label text-label-md text-on-surface">
                  Question
                </label>
                <input
                  id="faq-q"
                  type="text"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g. How do I track my Shipmozo delivery?"
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="faq-a" className="font-label text-label-md text-on-surface">
                  Answer
                </label>
                <textarea
                  id="faq-a"
                  rows={4}
                  required
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Provide clear answer details..."
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                />
              </div>

              <div className="pt-2 border-t border-outline-light flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingId(null);
                  }}
                  className="px-4 py-2.5 rounded-full border border-outline-light bg-surface hover:bg-sand font-label text-label-md text-on-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-teal-deep font-label text-label-md cursor-pointer"
                >
                  Save FAQ
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
