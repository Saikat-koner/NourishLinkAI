interface FooterProps {
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onOpenFaq?: () => void;
  onOpenSupport?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenPrivacy,
  onOpenTerms,
  onOpenFaq,
  onOpenSupport,
}) => {
  return (
    <footer className="w-full bg-[#FAF6EE] mt-10 border-t border-[#d8d2c4] transition-colors">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          {/* Col 1 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#00855d] to-[#006948] p-1 flex items-center justify-center text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M12 8v8" />
                  <path d="M8 12h8" />
                </svg>
              </div>
              <span className="font-headline font-bold text-lg text-[#006948]">NourishLink AI</span>
            </div>
            <p className="text-xs text-[#4a584e] leading-relaxed">
              Global zero-hunger operational command deploying edge vision, real-time microbial decay
              telemetry, and dynamic CVRPTW dispatch corridors across worldwide communities.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-[#006194] font-medium pt-1">
              <span className="material-symbols-outlined text-base">verified_user</span>
              <span>ISO 22000 Certified Cold-Chain Protocol</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-sm font-bold text-[#1b2620] mb-2">Global Partner Network</h4>
            <ul className="space-y-1 text-xs text-[#4a584e]">
              <li>United Nations World Food Programme (WFP)</li>
              <li>Global FoodBanking Network (GFN)</li>
              <li>Food Safety &amp; Standards Authorities</li>
              <li>UNDP SDG 2 Zero Hunger Acceleration Initiative</li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-sm font-bold text-[#1b2620] mb-2">Statutory Safeguards &amp; Help</h4>
            <ul className="space-y-1 text-xs text-[#4a584e]">
              <li>
                <button
                  onClick={onOpenTerms}
                  className="hover:text-[#006948] transition-colors cursor-pointer text-left"
                >
                  Good Samaritan Legal Protection Shield
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenFaq}
                  className="hover:text-[#006948] transition-colors cursor-pointer text-left"
                >
                  Food Safety &amp; Logistics FAQs
                </button>
              </li>
              <li>
                <span className="text-[#4a584e]">
                  Real-time Microbial HACCP Audit Vault
                </span>
              </li>
              <li>
                <span className="text-[#4a584e]">
                  Dynamic CVRPTW Route Optimization
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="text-sm font-bold text-[#1b2620] mb-2">Global Operations Desk</h4>
            <p className="text-xs text-[#4a584e] mb-1">
              Worldwide Civic Infrastructure Dispatch · 24/7 Operations Hub
            </p>
            <p className="text-xs text-[#1b2620] font-bold">
              International Hotline: +1 (800) 668-7474 / 1800-NOURISH
            </p>
            <p className="text-xs text-[#4a584e]">
              Encrypted Dispatch: dispatch@nourishlink.global
            </p>
          </div>
        </div>

        {/* Legal Shield Card */}
        <div className="bg-[#EFE9DC] rounded-xl p-4 mb-6 border border-[#d8d2c4] shadow-sm">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-[#006948] text-2xl mt-0.5">shield</span>
            <div>
              <h5 className="text-sm font-bold text-[#1b2620]">
                Statutory Good Samaritan Food Donation Protection
              </h5>
              <p className="text-xs text-[#4a584e] leading-relaxed mt-0.5">
                Registered donors, commercial kitchens, and verified volunteers worldwide are protected
                under statutory Good Samaritan food recovery laws. All food logged via NourishLink AI
                undergoing temperature &amp; sensory verification qualifies for safe civil liability exemption.
              </p>
            </div>
          </div>
        </div>

        {/* Copyright & Sublinks */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#4a584e]">
          <p>© 2026 NourishLink AI. Sovereign Civic Infrastructure under UN SDG 2 &amp; SDG 12 Alignment.</p>
          <div className="flex items-center gap-4 font-medium">
            <button
              onClick={onOpenPrivacy}
              className="hover:text-[#006948] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              onClick={onOpenTerms}
              className="hover:text-[#006948] transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              onClick={onOpenFaq}
              className="hover:text-[#006948] transition-colors cursor-pointer"
            >
              FAQs
            </button>
            <button
              onClick={onOpenSupport}
              className="hover:text-[#006948] transition-colors cursor-pointer font-bold text-[#006948]"
            >
              24/7 Rescue Desk
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
