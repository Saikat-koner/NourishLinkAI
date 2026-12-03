import React from 'react';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'privacy' | 'terms';
}

export const LegalModals: React.FC<LegalModalProps> = ({ isOpen, onClose, type }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#131b2e] rounded-2xl shadow-2xl border border-[#bccac0]/30 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-[#006948] to-[#004e35] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-2xl">
                {type === 'privacy' ? 'privacy_tip' : 'gavel'}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-headline font-bold">
                {type === 'privacy'
                  ? 'Data Privacy Policy & DPDP Act 2023 Compliance'
                  : 'Platform Terms & FSSAI Sec. 31-C Good Samaritan Protection'}
              </h2>
              <p className="text-xs text-white/80">
                Official statutory and legal protections for food donors and beneficiaries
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

        {/* Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-4 text-xs text-[#3d4a42] dark:text-[#94a3b8] leading-relaxed flex-1">
          {type === 'privacy' ? (
            <>
              <div>
                <h4 className="text-sm font-bold text-[#131b2e] dark:text-white mb-1">
                  1. Scope & Applicable Law
                </h4>
                <p>
                  This Privacy Policy governs the collection, processing, and storage of dispatch and donor data in accordance with the Digital Personal Data Protection (DPDP) Act, 2023 of India and standard global privacy principles.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#131b2e] dark:text-white mb-1">
                  2. Data Collected & Purpose
                </h4>
                <ul className="list-disc pl-4 space-y-1 mt-1">
                  <li><strong>Commercial Donor Identity:</strong> Facility name, FSSAI registration number, and GSTIN strictly for generating 80G tax receipts and food traceability logs.</li>
                  <li><strong>Corridor Geolocation:</strong> Pickup coordinates used solely by autonomous EV dispatch units to compute minimum-decay routes.</li>
                  <li><strong>Beneficiary Dignity Protection:</strong> Shelter headcount counts are anonymized; individual biometric or personal beneficiary data is never harvested or sold.</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#131b2e] dark:text-white mb-1">
                  3. Edge Vision & Food Photo Verification
                </h4>
                <p>
                  Food verification photographs are processed using Google Gemini multimodal models exclusively to assess hygiene, thermal steam patterns, and portion sizing. Images are purged after delivery verification.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#131b2e] dark:text-white mb-1">
                  4. Your Rights Under DPDP Act 2023
                </h4>
                <p>
                  You retain the right to access, rectify, or request deletion of your donor facility profile by emailing our designated Data Grievance Officer at <code>grievance@nourishlink.org.in</code>.
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h4 className="text-sm font-bold text-[#131b2e] dark:text-white mb-1">
                  1. Statutory Good Samaritan Protection (FSSAI Sec. 31-C)
                </h4>
                <p>
                  Pursuant to Section 31-C of the Food Safety and Standards (Recovery and Distribution of Surplus Food) Regulations, 2019, all food business operators, banquet halls, and caterers who donate surplus food in good faith to NourishLink AI are fully immune from any civil or criminal liability for the condition of such food, provided it complied with basic safety norms at the time of handoff.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#131b2e] dark:text-white mb-1">
                  2. Handoff Custody & Edge Verification
                </h4>
                <p>
                  Custody transfers immediately upon physical inspection and temperature timestamp logging by our trained corridor dispatch team. The donor is issued an irrevocable digital receipt.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#131b2e] dark:text-white mb-1">
                  3. Prohibited Practices
                </h4>
                <p>
                  Donors must not knowingly donate food that has exceeded its safe holding time, was contaminated during banquet service, or shows signs of spoilage. Intentional negligence voids statutory immunity.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#131b2e] dark:text-white mb-1">
                  4. Tax Deductions & 80G Compliance
                </h4>
                <p>
                  All donation receipts are issued under Section 80G of the Income Tax Act, 1961 through registered non-profit partner societies.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-[#faf8ff] dark:bg-[#0f172a] border-t border-[#bccac0]/20 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#006948] hover:bg-[#005137] text-white font-bold text-xs rounded-lg transition-all cursor-pointer"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
