import React, { useState } from 'react';

interface FaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQuickRescue: () => void;
}

interface FaqItem {
  q: string;
  a: string;
  tag: string;
}

export const FaqModal: React.FC<FaqModalProps> = ({ isOpen, onClose, onOpenQuickRescue }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [activeTag, setActiveTag] = useState<string>('All');

  if (!isOpen) return null;

  const faqs: FaqItem[] = [
    {
      q: 'How does FSSAI Section 31-C protect donors legally?',
      a: 'Section 31-C of the Food Safety and Standards (Recovery and Distribution of Surplus Food) Regulations grants complete statutory civil and criminal liability indemnity to food business operators who donate surplus food in good faith to recognized distribution agencies. Once the vehicle driver signs the temperature and batch handoff receipt, full legal custody transfers to NourishLink AI.',
      tag: 'Legal Protection',
    },
    {
      q: 'How is the CVRPTW algorithm keeping perishable food safe?',
      a: 'Our Capacitated Vehicle Routing Problem with Time Windows (CVRPTW) factors in microbial Arrhenius decay rates based on food type (dairy, gravies, cooked grains). If a hot curry (dal/sabzi) dips below 60°C or a cold item exceeds 8°C, the system triggers an autonomous corridor intercept, rerouting to the closest high-demand shelter node within 14 minutes.',
      tag: 'Logistics & Safety',
    },
    {
      q: 'Can our business claim tax exemptions or CSR benefits?',
      a: 'Yes. Commercial caterers, banquets, and hotels receive automated Form 10BE compliant receipts under Section 80G of the Indian Income Tax Act. In addition, Gold and Diamond tier donors receive Municipal Green Rebate certifications (up to ₹14,200 annual municipal solid waste tax deduction).',
      tag: 'Tax & CSR',
    },
    {
      q: 'What types of food can be donated on NourishLink AI?',
      a: 'Cooked banqueting surplus (curries, rice, rotis, dry preparations), bakery goods, pre-packaged dairy, fresh produce, and unserved catered meals. Stale, reheated multiple times, or foul-smelling food is strictly declined during the edge sensor handoff.',
      tag: 'Food Safety',
    },
    {
      q: 'How quickly does the rescue vehicle arrive upon dispatch?',
      a: 'Our autonomous fleet of insulated EV vans maintains an average corridor SLA of under 14 minutes across the GT Road Jalandhar–Phagwara–Ludhiana industrial zone. During wedding season peak hours, reserve temperature-controlled three-wheelers are stationed near major banquet clusters.',
      tag: 'Logistics & Safety',
    },
    {
      q: 'How do you prevent food waste on the receiving side?',
      a: 'Our Community Need Census tracks headcount demand, dietary preferences, and meal capacities for 32 certified shelters in real-time. Batches are never dumped at a single location; they are intelligently distributed according to node deficit capacity.',
      tag: 'Community Census',
    },
  ];

  const tags = ['All', 'Legal Protection', 'Logistics & Safety', 'Tax & CSR', 'Food Safety', 'Community Census'];

  const filteredFaqs = activeTag === 'All' ? faqs : faqs.filter((f) => f.tag === activeTag);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-[#131b2e] rounded-2xl shadow-2xl border border-[#bccac0]/30 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-[#006948] to-[#004e35] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-2xl">quiz</span>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-headline font-bold">
                Food Safety, Legal & Logistics FAQs
              </h2>
              <p className="text-xs text-white/80">
                Statutory Good Samaritan guidelines, cold-chain protocol, and tax benefits
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Tag Filters */}
        <div className="p-3 bg-[#faf8ff] dark:bg-[#0f172a] border-b border-[#bccac0]/20 flex items-center gap-2 overflow-x-auto text-xs">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`px-3 py-1 rounded-full font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeTag === tag
                  ? 'bg-[#006948] text-white'
                  : 'bg-white dark:bg-[#1e293b] text-[#6d7a72] dark:text-[#94a3b8] border border-[#bccac0]/30 hover:border-[#006948]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* FAQs Accordion */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-3 flex-1">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-[#bccac0]/25 bg-[#faf8ff] dark:bg-[#0f172a] overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#006948]/10 dark:bg-white/10 text-[#006948] dark:text-[#85f8c4] font-bold">
                      {faq.tag}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[#131b2e] dark:text-white">
                      {faq.q}
                    </span>
                  </div>
                  <span
                    className={`material-symbols-outlined text-xl text-[#006948] dark:text-[#85f8c4] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-[#3d4a42] dark:text-[#94a3b8] leading-relaxed border-t border-[#bccac0]/15 bg-white dark:bg-[#131b2e]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-[#faf8ff] dark:bg-[#0f172a] border-t border-[#bccac0]/20 flex items-center justify-between text-xs">
          <span className="text-[#6d7a72] dark:text-[#94a3b8]">
            Need immediate assistance? 24/7 Hotline: <strong>1800-668-7474</strong>
          </span>
          <button
            onClick={() => {
              onClose();
              onOpenQuickRescue();
            }}
            className="px-4 py-1.5 bg-[#904d00] hover:bg-[#6e3900] text-white font-bold rounded-lg shadow-sm transition-all cursor-pointer"
          >
            Dispatch Quick Rescue
          </button>
        </div>
      </div>
    </div>
  );
};
