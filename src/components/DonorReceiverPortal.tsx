import React, { useState, useEffect } from 'react';
import { DonorReceiverSubTab, FoodCategory, InboundConsignment, CommunityCensusReport } from '../types.ts';
import { LocationSelector } from './LocationSelector.tsx';
import { calculateDecayWindow, calculateEmissionsDiverted } from '../utils/rescueMath.ts';
import { DEFAULT_DONOR_PROFILE } from './DonorProfileModal.tsx';
import { DonationHistoryTimeline, INITIAL_RESCUE_OPERATIONS } from './DonationHistoryTimeline.tsx';
import { CommunityLeaderboard } from './CommunityLeaderboard.tsx';
import { FoodInspectionResponse, requestFoodInspection } from '../utils/geminiClient.ts';
import { useLanguage } from '../context/LanguageContext.tsx';

interface DonorReceiverPortalProps {
  initialSubTab?: DonorReceiverSubTab;
  onDispatchToFleet?: (data: any) => void;
  communityReports?: CommunityCensusReport[];
  onSendCommunityReport?: (report: CommunityCensusReport) => void;
}

export const DonorReceiverPortal: React.FC<DonorReceiverPortalProps> = ({
  initialSubTab = 'donate',
  onDispatchToFleet,
  communityReports = [],
  onSendCommunityReport,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<DonorReceiverSubTab>(initialSubTab);

  // Sync sub-tab if prop changes
  useEffect(() => {
    setActiveSubTab(initialSubTab);
  }, [initialSubTab]);

  // Food Categories - ONLY displaying the TYPE/CATEGORY as requested by user
  const foodCategories: FoodCategory[] = [
    {
      id: 'legume-gravy',
      name: 'Legume / Wet Curry',
      description: 'Lentils, Dal, Chana, Sambar',
      icon: 'soup_kitchen',
      defaultTemp: 71.8,
      baseSafeMinutes: 208,
    },
    {
      id: 'dairy-rich',
      name: 'Dairy / Rich Gravy',
      description: 'Paneer, Cream, Makhani, Kofta',
      icon: 'restaurant',
      defaultTemp: 72.0,
      baseSafeMinutes: 180,
    },
    {
      id: 'baked-grain',
      name: 'Baked Grain / Breads',
      description: 'Roti, Naan, Paratha, Kulcha',
      icon: 'bakery_dining',
      defaultTemp: 68.0,
      baseSafeMinutes: 245,
    },
    {
      id: 'steamed-rice',
      name: 'Steamed Rice & Pulses',
      description: 'Basmati Rice, Pulao, Khichdi',
      icon: 'rice_bowl',
      defaultTemp: 76.2,
      baseSafeMinutes: 210,
    },
    {
      id: 'sweets-dessert',
      name: 'Sweets & Desserts',
      description: 'Kheer, Halwa, Gulab Jamun',
      icon: 'cake',
      defaultTemp: 65.0,
      baseSafeMinutes: 195,
    },
    {
      id: 'dry-sabzi',
      name: 'Dry Sabzi / Mixed Veg',
      description: 'Aloo Gobhi, Bhindi, Mix Veg',
      icon: 'nutrition',
      defaultTemp: 70.0,
      baseSafeMinutes: 220,
    },
  ];

  // Donor form state
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory>(foodCategories[0]);
  const [typedFoodName, setTypedFoodName] = useState('Dal Makhani & Jeera Rice');
  const [portions, setPortions] = useState(120);
  const [cookingTime, setCookingTime] = useState('21:15');
  const [dietary, setDietary] = useState<'veg' | 'jain' | 'halal'>('veg');
  const [donorKitchenName, setDonorKitchenName] = useState('Haveli Banquets & Heritage Kitchen');
  const [dispatchMode, setDispatchMode] = useState<'ngo-fleet' | 'self-deliver'>('ngo-fleet');

  // Location for Donor Pickup
  const [donorLocation, setDonorLocation] = useState({
    lat: 31.3260,
    lng: 75.5762,
    address: 'GT Road, Jalandhar Bypass, Punjab',
    method: 'map' as 'gps' | 'map',
  });

  const { currentLanguage } = useLanguage();

  // Vision scanner state (powered by Google Gemini multimodal inspection)
  const [isScanning, setIsScanning] = useState(false);
  const [thermalTemp, setThermalTemp] = useState(71.8);
  const [steamVapor, setSteamVapor] = useState(97.4);
  const [freshnessGrade, setFreshnessGrade] = useState(98);
  const [modelConfidence, setModelConfidence] = useState(99.4);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState<string | null>(null);
  const [geminiInspection, setGeminiInspection] = useState<FoodInspectionResponse | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  // Inbound Consignments for Receivers
  const [inboundDeliveries, setInboundDeliveries] = useState<InboundConsignment[]>([
    {
      id: 'in-1',
      dispatchId: 'NL-JAL-8841',
      foodName: 'Dal Makhani & Basmati Pulao',
      foodType: 'Legume / Wet Curry',
      portions: 180,
      donorName: 'Phagwara Palace Resort',
      driverName: 'Gurpreet Singh',
      driverPhone: '+91 98765-43210',
      etaMinutes: 11,
      status: 'En Route',
      tempReading: '69.4°C Hot Hold',
      haccpSafe: true,
      tamperSealCode: 'SEAL-8921-PB',
    },
    {
      id: 'in-2',
      dispatchId: 'NL-LD-9902',
      foodName: 'Kheer & Sweetened Rice Cups',
      foodType: 'Sweets & Desserts',
      portions: 140,
      donorName: 'Haveli Heritage Kitchen',
      driverName: 'Manjit Kaur (E-Rickshaw)',
      driverPhone: '+91 98140-55214',
      etaMinutes: 8,
      status: 'En Route',
      tempReading: '3.8°C Chilled Safe',
      haccpSafe: true,
      tamperSealCode: 'SEAL-4401-ER',
    },
  ]);

  // Community Census & Food Aid form state
  const [reqShelterName, setReqShelterName] = useState('Phagwara Sugar Mill Basti');
  const [reqCategory, setReqCategory] = useState<CommunityCensusReport['category']>('Slum Cluster');
  const [reqHeadcount, setReqHeadcount] = useState(75);
  const [reqChildren, setReqChildren] = useState(24);
  const [reqElderly, setReqElderly] = useState(14);
  const [reqMealType, setReqMealType] = useState('Hot Cooked Dinner (Khichdi or Dal-Roti)');
  const [reqUrgency, setReqUrgency] = useState('Critical Need (< 1 hr)');
  const [reqReporterName, setReqReporterName] = useState('Harpreet Kaur');
  const [reqReporterPhone, setReqReporterPhone] = useState('+91 98721-44512');
  const [reqNotes, setReqNotes] = useState('Behind Mill Gate 4, near municipal tube-well. Water supply limited.');
  const [reqLocation, setReqLocation] = useState({
    lat: 31.2215,
    lng: 75.7650,
    address: 'Sugar Mill Labour Basti, GT Road, Phagwara, Punjab',
    method: 'gps' as 'gps' | 'map',
  });

  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

  // Countdown timer
  const [countdownSeconds, setCountdownSeconds] = useState(3 * 3600 + 28 * 60 + 44);
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `0${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const showToast = (title: string, message: string) => {
    setToast(null);
    setTimeout(() => {
      setToast({ title, message });
    }, 50);
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const handleFoodPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setScanError('Please upload a JPEG, PNG, or WebP food tray photo.');
      return;
    }
    if (file.size > 7 * 1024 * 1024) {
      setScanError('Photo must be under 7 MB.');
      return;
    }
    setScanError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setUploadedPreviewUrl(dataUrl);
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setUploadedBase64(base64);
      setUploadedMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleRunScan = async () => {
    setIsScanning(true);
    setScanError(null);
    try {
      const result = await requestFoodInspection({
        imageBase64: uploadedBase64 ?? undefined,
        imageMimeType: uploadedMimeType ?? undefined,
        dishName: typedFoodName,
        category: selectedCategory.name,
        portions,
        cookingTime,
        temperatureC: thermalTemp,
        dietary,
        language: currentLanguage,
      });

      setGeminiInspection(result);
      setFreshnessGrade(Math.max(0, Math.min(100, result.freshnessScore)));
      setModelConfidence(Number(result.confidencePercent.toFixed(1)));
      if (result.safeHoldingMinutes > 0) {
        setCountdownSeconds(result.safeHoldingMinutes * 60);
      }

      showToast(
        'Gemini Food Safety Inspection Complete',
        `${result.detectedDishName} | Grade: ${result.haccpGrade} (${result.freshnessScore}/100) | Safe Window: ~${result.safeHoldingMinutes} mins`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini food inspection failed.';
      setScanError(msg);
      showToast('Inspection Error', msg);
    } finally {
      setIsScanning(false);
    }
  };

  const handleApplyGeminiMetadata = () => {
    if (!geminiInspection) return;
    setTypedFoodName(geminiInspection.detectedDishName);
    const matchedCat = foodCategories.find((c) => c.id === geminiInspection.recommendedCategoryId);
    if (matchedCat) {
      setSelectedCategory(matchedCat);
    }
    if (['veg', 'jain', 'halal'].includes(geminiInspection.dietaryClassification)) {
      setDietary(geminiInspection.dietaryClassification);
    }
    showToast(
      'AI Findings Applied',
      `Updated intake form with "${geminiInspection.detectedDishName}" and HACCP holding window.`
    );
  };

  const handleBroadcastRescue = () => {
    showToast(
      'Rescue Consignment Dispatched!',
      `Logged ${portions} portions of "${typedFoodName}" (${selectedCategory.name}) from ${donorKitchenName}. Location: ${donorLocation.address}. FSSAI legal immunity anchored.`
    );
    if (onDispatchToFleet) {
      onDispatchToFleet({
        foodName: typedFoodName,
        category: selectedCategory.name,
        portions,
        donorName: donorKitchenName,
        location: donorLocation,
      });
    }
  };

  const handleReceiverVerifyHandover = (id: string) => {
    setInboundDeliveries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'Verified Handover' } : item))
    );
    showToast(
      'Consignment Handover Confirmed!',
      'Tamper-seal verified intact. Beneficiary dignity tokens signed and logged.'
    );
  };

  const handleRequestAidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqShelterName.trim()) {
      showToast('Validation Error', 'Please enter a facility or settlement name.');
      return;
    }

    const newReport: CommunityCensusReport = {
      id: `rep-${Date.now()}`,
      facilityName: reqShelterName.trim(),
      category: reqCategory,
      headcount: reqHeadcount,
      children: reqChildren,
      elderly: reqElderly,
      urgency: reqUrgency,
      foodPreference: reqMealType,
      reporterName: reqReporterName.trim() || 'Community Scout',
      reporterPhone: reqReporterPhone.trim() || '+91 98765-XXXXX',
      locationAddress: reqLocation.address,
      lat: reqLocation.lat,
      lng: reqLocation.lng,
      locationMethod: reqLocation.method,
      notes: reqNotes.trim(),
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
    };

    if (onSendCommunityReport) {
      onSendCommunityReport(newReport);
    }

    showToast(
      'Census Transmitted to Admin Desk!',
      `Report for ${reqHeadcount} people at "${newReport.facilityName}" sent with accurate ${
        reqLocation.method === 'gps' ? 'GPS auto-lock' : 'Map-pointed coordinates'
      } (Lat: ${reqLocation.lat.toFixed(4)}, Lon: ${reqLocation.lng.toFixed(4)}). Awaiting admin grid entry.`
    );

    // Reset fields for next entry
    setReqShelterName('');
    setReqNotes('');
  };

  const weightKg = Math.round(portions * 0.35);
  const emissions = calculateEmissionsDiverted(portions);
  const decayPhysics = calculateDecayWindow(selectedCategory.name);

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Top Portal Banner with Sub-Nav Switcher */}
      <div className="w-full bg-[#f2f3ff] px-4 md:px-6 py-4 border-b border-[#bccac0]/30 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#85f8c4] text-[#002114] text-xs font-bold uppercase tracking-wider">
                Community Portal
              </span>
              <span className="text-xs text-[#3d4a42] font-semibold">Donors, Receivers &amp; Shelters</span>
            </div>
            <h1 className="font-headline font-extrabold text-2xl lg:text-3xl text-[#006948] tracking-tight mt-0.5">
              Donor &amp; Receiver Community Portal
            </h1>
            <p className="text-xs text-[#3d4a42] max-w-2xl mt-0.5">
              Log commercial surplus, track inbound delivery vans to unhoused shelters, and request
              free emergency hot meals under FSSAI Section 31(C) Good Samaritan protection.
            </p>
          </div>

          {/* Sub-Tab Navigation */}
          <div className="flex items-center p-1 bg-[#eaedff] rounded-xl border border-[#bccac0]/30 gap-1">
            <button
              onClick={() => setActiveSubTab('donate')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'donate'
                  ? 'bg-[#006948] text-white shadow-sm'
                  : 'text-[#3d4a42] hover:bg-white hover:text-[#131b2e]'
              }`}
            >
              <span className="material-symbols-outlined text-base">soup_kitchen</span>
              <span>1. Donate Food Surplus</span>
            </button>

            <button
              onClick={() => setActiveSubTab('receive')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'receive'
                  ? 'bg-[#006948] text-white shadow-sm'
                  : 'text-[#3d4a42] hover:bg-white hover:text-[#131b2e]'
              }`}
            >
              <span className="material-symbols-outlined text-base">night_shelter</span>
              <span>2. Receiver / Shelter Hub</span>
            </button>

            <button
              onClick={() => setActiveSubTab('request-aid')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'request-aid'
                  ? 'bg-[#006948] text-white shadow-sm'
                  : 'text-[#3d4a42] hover:bg-white hover:text-[#131b2e]'
              }`}
            >
              <span className="material-symbols-outlined text-base">how_to_reg</span>
              <span>3. Community Census &amp; Aid</span>
            </button>

            <button
              onClick={() => setActiveSubTab('rewards')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'rewards'
                  ? 'bg-[#006948] text-white shadow-sm'
                  : 'text-[#3d4a42] hover:bg-white hover:text-[#131b2e]'
              }`}
            >
              <span className="material-symbols-outlined text-base">military_tech</span>
              <span>4. Gamified Impact &amp; Rewards</span>
            </button>

            <button
              onClick={() => setActiveSubTab('leaderboard')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSubTab === 'leaderboard'
                  ? 'bg-[#006948] text-white shadow-sm'
                  : 'text-[#3d4a42] hover:bg-white hover:text-[#131b2e]'
              }`}
            >
              <span className="material-symbols-outlined text-base">leaderboard</span>
              <span>5. Community Leaderboard</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Sub-Tab Views */}
      <div className="max-w-7xl mx-auto w-full px-4 md:px-6 py-6">
        {/* SUB-TAB 1: DONATE FOOD SURPLUS */}
        {activeSubTab === 'donate' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column (7 cols): Food Type Selector, Typing Dish Name, Volume, Location */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-[#bccac0]/30 space-y-5">
                <div className="flex items-center justify-between pb-3 -mx-6 -mt-6 p-4 bg-[#f2f3ff] rounded-t-xl border-b border-[#bccac0]/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#006948] text-xl">fastfood</span>
                    <h2 className="font-headline font-bold text-base text-[#131b2e]">
                      Surplus Food Intake (Category &amp; Dish Details)
                    </h2>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#e2e7ff] text-[#3d4a42] font-semibold">
                    Step 1 of 3
                  </span>
                </div>

                {/* Donor Kitchen Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#131b2e] uppercase tracking-wider block">
                    Donor Kitchen / Commercial Facility Name
                  </label>
                  <input
                    type="text"
                    required
                    value={donorKitchenName}
                    onChange={(e) => setDonorKitchenName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#f2f3ff] text-xs font-bold text-[#131b2e] rounded-lg border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#006948]"
                  />
                </div>

                {/* Cooked Food Type (Showing ONLY the Category/Type of Food as Requested!) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#131b2e] uppercase tracking-wider block">
                      Cooked Food Type (Select Primary Category)
                    </label>
                    <span className="text-[11px] text-[#006948] font-bold">
                      Selected: {selectedCategory.name}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {foodCategories.map((cat) => {
                      const isSelected = selectedCategory.id === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat);
                            setThermalTemp(cat.defaultTemp);
                          }}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all text-center cursor-pointer border ${
                            isSelected
                              ? 'bg-[#00855d] text-[#f5fff7] shadow-sm border-[#006948]'
                              : 'bg-[#eaedff] text-[#131b2e] hover:bg-[#e2e7ff] border-transparent'
                          }`}
                        >
                          <span className="material-symbols-outlined text-2xl mb-1">{cat.icon}</span>
                          {/* Showing ONLY the Type/Category name here! */}
                          <span className="text-xs font-bold leading-tight">{cat.name}</span>
                          <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-[#f5fff7]/85' : 'text-[#3d4a42]'}`}>
                            {cat.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Text Input for Typing Specific Food Name (As explicitly requested by the user!) */}
                <div className="space-y-1.5 bg-[#eaedff]/60 p-4 rounded-xl border border-[#006948]/20">
                  <label className="text-xs font-bold text-[#131b2e] flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-base text-[#006948]">edit_note</span>
                      Type Specific Food / Dish Name
                    </span>
                    <span className="text-[10px] text-[#3d4a42] font-semibold">Enter recipe details</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kadhai Paneer &amp; Butter Tandoori Roti, Dal Tadka with Jeera Rice..."
                    value={typedFoodName}
                    onChange={(e) => setTypedFoodName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white text-sm font-semibold text-[#131b2e] rounded-lg border border-[#bccac0]/40 focus:outline-none focus:ring-2 focus:ring-[#006948]"
                  />
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-[#3d4a42]">
                    <span className="font-semibold">Quick Suggestions:</span>
                    {['Dal Makhani & Basmati Rice', 'Paneer Butter Masala', 'Tandoori Roti & Mixed Veg', 'Khichdi & Mixed Lentils'].map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setTypedFoodName(sug)}
                        className="px-2 py-0.5 bg-white rounded border border-[#bccac0]/30 hover:bg-[#eaedff] text-[#006948] font-medium cursor-pointer"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity Slider */}
                <div className="bg-[#f2f3ff] p-4 rounded-xl border border-[#bccac0]/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#131b2e]">Surplus Volume / Estimated Yield</span>
                    <div className="flex items-baseline gap-1">
                      <span className="font-headline font-bold text-xl text-[#006948] font-mono">{portions}</span>
                      <span className="text-xs text-[#3d4a42]">Meals (~{weightKg} kg)</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="600"
                    step="10"
                    value={portions}
                    onChange={(e) => setPortions(parseInt(e.target.value, 10))}
                    className="w-full accent-[#006948] h-2 bg-[#dae2fd] rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#3d4a42] font-medium">
                    <span>Small Banquet (20)</span>
                    <span>Medium Hall (250)</span>
                    <span>Mega Gala (600+)</span>
                  </div>
                </div>

                {/* Cooking Time & Dietary Profile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#131b2e]">Cooking Completion Time</label>
                    <div className="flex items-center gap-2 bg-[#eaedff] p-2.5 rounded-lg border border-[#bccac0]/20">
                      <span className="material-symbols-outlined text-[#006948] text-xl">schedule</span>
                      <input
                        type="time"
                        value={cookingTime}
                        onChange={(e) => setCookingTime(e.target.value)}
                        className="bg-transparent text-sm font-bold text-[#131b2e] focus:outline-none w-full"
                      />
                      <span className="text-[11px] text-[#3d4a42] whitespace-nowrap">IST (Tonight)</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#131b2e]">Dietary &amp; Sanctity Profile</label>
                    <div className="flex items-center gap-1 bg-[#eaedff] p-1 rounded-lg border border-[#bccac0]/20">
                      {[
                        { id: 'veg', label: 'Pure Veg' },
                        { id: 'jain', label: 'Jain Safe' },
                        { id: 'halal', label: 'Halal/NV' },
                      ].map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setDietary(d.id as any);
                            showToast('Dietary Flag Updated', `Sanctity protocol set to: ${d.label.toUpperCase()}`);
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-md text-xs font-bold transition-all cursor-pointer ${
                            dietary === d.id
                              ? 'bg-[#006948] text-white shadow-sm'
                              : 'text-[#131b2e] hover:bg-[#e2e7ff]'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Location Marking with 2 Options (GPS & Map Click) as requested! */}
                <LocationSelector
                  initialLat={donorLocation.lat}
                  initialLng={donorLocation.lng}
                  initialAddress={donorLocation.address}
                  onLocationChange={(loc) => setDonorLocation(loc)}
                />
              </div>

              {/* Arrhenius Microbial Decay Physics Card */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-[#bccac0]/30 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#bccac0]/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#904d00] text-xl">thermostat</span>
                    <h3 className="font-headline font-bold text-sm text-[#131b2e]">
                      Predictive Thermal Shelf-Life Window
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#ffdcc3] text-[#2f1500] text-xs font-bold">
                    Arrhenius Calculation
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[#f2f3ff] p-4 rounded-xl border border-[#bccac0]/20 space-y-1">
                    <span className="text-[10px] text-[#3d4a42] uppercase font-bold">Safe Consumption Window</span>
                    <div className="font-headline font-extrabold text-2xl text-[#006948] font-mono">
                      {formatCountdown(countdownSeconds)}
                    </div>
                    <span className="text-[11px] text-[#3d4a42] block">
                      Category "{selectedCategory.name}" safe holding window: ~{decayPhysics.safeMinutes} mins
                    </span>
                  </div>

                  <div className="bg-[#f2f3ff] p-4 rounded-xl border border-[#bccac0]/20 space-y-1">
                    <span className="text-[10px] text-[#3d4a42] uppercase font-bold">Good Samaritan Safe Harbor</span>
                    <div className="text-xs font-bold text-[#006948] flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">verified_user</span>
                      Section 31(C) Statutory Indemnity
                    </div>
                    <span className="text-[11px] text-[#3d4a42] block">
                      Protected against donor liability upon verified transfer.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (5 cols): AI Vision Scanner & Manifest */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {/* Gemini Vision & HACCP Inspector */}
              <div className="bg-white dark:bg-[#131b2e] p-6 rounded-xl shadow-sm border border-[#bccac0]/30 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#bccac0]/20 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#006948] dark:text-emerald-400 text-xl">photo_camera</span>
                    <h3 className="font-headline font-bold text-base text-[#131b2e] dark:text-slate-100">
                      Snap-to-Verify Gemini Vision AI
                    </h3>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#85f8c4] text-[#002114] font-bold">
                    Gemini Vision
                  </span>
                </div>

                {/* Camera / Uploaded Photo Viewport */}
                <div className="relative w-full aspect-video bg-[#131b2e] rounded-xl overflow-hidden shadow-inner flex flex-col justify-between p-3">
                  <img
                    alt="Food surplus tray preview"
                    className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
                    src={
                      uploadedPreviewUrl ||
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuAItXNOgQhhNPkGpWe-TyJqy4rLt_K6aYtxiZCTGT4ylRnfcASaYZ1DhkYdcjXRAbz76Ot754YOXPSSFkOXBF89ATiHzr0k-PtvzbDHjBGDPxH4X8NccdwZu9FZCxOIpkMOgJXiZfIMPBOj-Bgj0sO_M3TwxgKurPjBAjhiz53ma8_UJXboGf1JbN0K2OZINb0JYZqtGZ8dKoN9g-MsSbpIpMaI1PJTO7URVvYNGsKxSDfO6xmHuTijbw'
                    }
                  />

                  <div className="relative z-10 flex items-center justify-between font-mono font-bold text-[10px] text-white bg-black/60 backdrop-blur-md px-2 py-1 rounded">
                    <span className="flex items-center gap-1 text-[#85f8c4]">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      {uploadedPreviewUrl ? 'CUSTOM PHOTO LOADED' : 'LIVE TRAY PREVIEW'}
                    </span>
                    <span className="text-[#85f8c4]">CONFIDENCE: {modelConfidence}%</span>
                  </div>

                  {/* Bounding Box Annotated with Food Name */}
                  <div className="relative z-10 my-auto w-full px-2">
                    <div
                      className={`w-4/5 mx-auto p-2 rounded bg-[#006948]/20 border-2 border-[#85f8c4] transition-all duration-500 ${
                        isScanning ? 'scale-95 opacity-60' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start font-mono font-bold text-[10px]">
                        <span className="bg-[#006948] text-white px-1.5 py-0.5 rounded truncate max-w-[170px]">
                          {(geminiInspection?.detectedDishName || typedFoodName).toUpperCase()}
                        </span>
                        <span className="bg-black/80 text-[#85f8c4] px-1.5 py-0.5 rounded">
                          SCORE: {freshnessGrade}/100
                        </span>
                      </div>
                      <div className="h-12 flex items-center justify-center">
                        <span className={`material-symbols-outlined text-2xl text-[#85f8c4] ${isScanning ? 'animate-spin' : ''}`}>
                          {isScanning ? 'progress_activity' : 'data_saver_on'}
                        </span>
                      </div>
                      <div className="flex justify-between items-end font-mono text-[10px] text-white bg-black/80 p-1 rounded">
                        <span className="text-[#ffdcc3]">TEMP_IR: {thermalTemp}°C</span>
                        <span className="text-[#85f8c4]">
                          HACCP: {geminiInspection?.haccpGrade || 'Class A+'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between text-[11px] text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded">
                    <span>Vapor: {steamVapor}% Peak</span>
                    <span className="text-[#85f8c4] font-bold">
                      {geminiInspection?.recommendedContainment || 'Hot Holding Safe'}
                    </span>
                  </div>
                </div>

                {/* Upload Real Food Photo + Run Gemini Scan */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex-1 py-2.5 px-3 bg-[#FAF6EE] dark:bg-slate-800 hover:bg-[#EBE4D5] dark:hover:bg-slate-700 text-[#18221c] dark:text-slate-100 text-xs font-bold rounded-lg border border-[#bccac0]/40 dark:border-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                    <span className="material-symbols-outlined text-base text-[#006948] dark:text-emerald-400">upload</span>
                    <span>{uploadedPreviewUrl ? 'Change Food Photo' : 'Upload Food Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFoodPhotoChange}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    disabled={isScanning}
                    onClick={handleRunScan}
                    className="flex-1 py-2.5 px-3 bg-[#006948] text-white text-xs font-bold rounded-lg shadow-sm hover:bg-[#00855d] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-75"
                  >
                    <span className={`material-symbols-outlined text-base ${isScanning ? 'animate-spin' : ''}`}>
                      {isScanning ? 'progress_activity' : 'auto_awesome'}
                    </span>
                    <span>{isScanning ? 'Inspecting with Gemini...' : 'Inspect with Gemini AI'}</span>
                  </button>
                </div>

                {scanError && (
                  <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-1.5">
                    <span className="material-symbols-outlined text-sm mt-0.5">error</span>
                    <span>{scanError}</span>
                  </div>
                )}

                {geminiInspection && (
                  <div className="p-3.5 rounded-xl bg-[#FAF6EE] dark:bg-slate-900/70 border border-[#006948]/30 dark:border-emerald-800/60 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#006948] dark:text-emerald-400 flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">verified</span>
                        Gemini Inspection Report
                      </span>
                      <button
                        type="button"
                        onClick={handleApplyGeminiMetadata}
                        className="px-2 py-0.5 rounded bg-[#006948] text-white text-[10px] font-bold hover:bg-[#00855d] cursor-pointer"
                      >
                        Apply to Form
                      </button>
                    </div>
                    <p className="text-[#18221c] dark:text-slate-200 leading-relaxed">
                      <strong>Observations:</strong> {geminiInspection.visualObservations}
                    </p>
                    <p className="text-[#3d4a42] dark:text-slate-300 leading-relaxed">
                      <strong>Handling:</strong> {geminiInspection.handlingGuidance}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 text-[10px] font-semibold">
                        Risk: {geminiInspection.primaryPathogenRisk}
                      </span>
                      {geminiInspection.allergens.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 text-[10px] font-semibold">
                          Allergens: {geminiInspection.allergens.join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Legal Manifest & Final Dispatch */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-[#bccac0]/30 space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#bccac0]/20">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#006948] text-xl">verified_user</span>
                    <h3 className="font-headline font-bold text-base text-[#131b2e]">
                      FSSAI Digital Rescue Manifest
                    </h3>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#006948] text-white font-bold">
                    Sec. 31(C)
                  </span>
                </div>

                <div className="bg-[#f2f3ff] p-4 rounded-xl space-y-2 border border-[#bccac0]/20 text-xs">
                  <div className="flex justify-between font-mono pb-1 border-b border-[#bccac0]/20">
                    <span className="text-[#3d4a42]">Token:</span>
                    <span className="font-bold text-[#131b2e]">NL-JAL-2025-0892</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#3d4a42]">Donor:</span>
                    <span className="font-bold text-[#131b2e]">{donorKitchenName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#3d4a42]">Dish Name:</span>
                    <span className="font-bold text-[#006948]">{typedFoodName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#3d4a42]">Food Type:</span>
                    <span className="font-semibold text-[#131b2e]">{selectedCategory.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#3d4a42]">Portions:</span>
                    <span className="font-bold text-[#131b2e]">{portions} (~{weightKg} kg)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#3d4a42]">Pickup GPS:</span>
                    <span className="font-mono text-[11px] text-[#006194]">
                      {donorLocation.lat}°, {donorLocation.lng}°
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBroadcastRescue}
                  className="w-full py-3 bg-[#006948] text-white font-headline font-bold text-sm rounded-xl shadow-md hover:bg-[#00855d] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <span className="material-symbols-outlined text-xl">send</span>
                  <span>Broadcast Rescue &amp; Lock Manifest</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: RECEIVER / SHELTER HUB */}
        {activeSubTab === 'receive' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#bccac0]/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#bccac0]/20">
                <div>
                  <h2 className="font-headline font-bold text-lg text-[#131b2e]">
                    Shelter Inbound Food Delivery Radar
                  </h2>
                  <p className="text-xs text-[#3d4a42]">
                    Active deliveries heading to verified rain baseras, orphanages, and migrant feeding hubs.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-[#eaedff] text-[#006948] text-xs font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#006948] animate-pulse"></span>
                    2 Active Consignments
                  </span>
                </div>
              </div>

              {/* Delivery Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inboundDeliveries.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 rounded-xl bg-[#f2f3ff] border border-[#bccac0]/30 space-y-3 shadow-xs hover:border-[#006948] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#85f8c4] text-[#002114] text-[11px] font-bold">
                        {item.status}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#006194]">
                        ETA: {item.etaMinutes} mins
                      </span>
                    </div>

                    <div>
                      <h4 className="font-headline font-bold text-base text-[#131b2e]">
                        {item.foodName}
                      </h4>
                      <div className="text-xs text-[#3d4a42] mt-0.5">
                        Category: <strong className="text-[#131b2e]">{item.foodType}</strong> • {item.portions} Portions
                      </div>
                    </div>

                    <div className="p-2.5 bg-white rounded-lg text-xs space-y-1 text-[#3d4a42] border border-[#bccac0]/20">
                      <div className="flex justify-between">
                        <span>Donor:</span>
                        <strong className="text-[#131b2e]">{item.donorName}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Driver:</span>
                        <strong className="text-[#131b2e]">{item.driverName} ({item.driverPhone})</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Telemetry:</span>
                        <strong className="text-[#006948]">{item.tempReading}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Tamper Seal:</span>
                        <span className="font-mono font-bold text-[#131b2e]">{item.tamperSealCode}</span>
                      </div>
                    </div>

                    <div className="pt-1">
                      {item.status === 'Verified Handover' ? (
                        <div className="w-full py-2 bg-[#85f8c4] text-[#002114] text-xs font-bold rounded-lg text-center flex items-center justify-center gap-1.5">
                          <span className="material-symbols-outlined text-sm">check_circle</span>
                          <span>Handover Complete &amp; Digitally Signed</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleReceiverVerifyHandover(item.id)}
                          className="w-full py-2.5 bg-[#006948] text-white text-xs font-bold rounded-lg shadow-sm hover:bg-[#00855d] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base">verified</span>
                          <span>Verify Tamper Seal &amp; Confirm Handover</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dignity Card Balance Overview */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#bccac0]/30 space-y-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#006948] text-xl">contactless</span>
                <h3 className="font-headline font-bold text-base text-[#131b2e]">
                  Offline Dignity Token Card Inventory
                </h3>
              </div>
              <p className="text-xs text-[#3d4a42] leading-relaxed">
                Shelters issue pre-printed Khalsa Aid NFC / QR cards to unhoused individuals. Every meal
                tap is recorded without biometric surveillance or Aadhaar mandate, protecting migrant safety.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                <div className="bg-[#f2f3ff] p-3 rounded-lg border border-[#bccac0]/20">
                  <span className="text-[10px] text-[#3d4a42] uppercase font-bold block">Issued Cards</span>
                  <span className="font-headline font-bold text-xl text-[#006948] font-mono">1,390</span>
                </div>
                <div className="bg-[#f2f3ff] p-3 rounded-lg border border-[#bccac0]/20">
                  <span className="text-[10px] text-[#3d4a42] uppercase font-bold block">Meals Served Today</span>
                  <span className="font-headline font-bold text-xl text-[#904d00] font-mono">840</span>
                </div>
                <div className="bg-[#f2f3ff] p-3 rounded-lg border border-[#bccac0]/20">
                  <span className="text-[10px] text-[#3d4a42] uppercase font-bold block">Dignity Integrity</span>
                  <span className="font-headline font-bold text-xl text-[#006194] font-mono">100% Free</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: SEND COMMUNITY PEOPLE CENSUS TO ADMIN DESK */}
        {activeSubTab === 'request-aid' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Header / Instructions Banner */}
            <div className="bg-gradient-to-r from-[#004b33] via-[#006948] to-[#00855d] text-white p-6 sm:p-8 rounded-2xl shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#85f8c4] text-[#002114] text-xs font-bold uppercase tracking-wider">
                    Grassroots Community Telemetry
                  </span>
                  <span className="text-emerald-200 text-xs font-medium">GT Road Food Corridor</span>
                </div>
                <h2 className="font-headline font-extrabold text-2xl lg:text-3xl text-white tracking-tight">
                  Send Community People Census to Admin Desk
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                  Field scouts, shelter coordinators, and local community members: submit accurate headcount
                  censuses of people needing food. Pinpoint the exact location using <strong>GPS auto-detection</strong> or by <strong>pointing directly on the interactive map</strong>. The dispatch admin will review your report and enter it straight into the active autonomous rescue grid.
                </p>
              </div>

              <div className="flex flex-col gap-2 shrink-0 bg-black/30 backdrop-blur-md p-4 rounded-xl border border-white/20 text-xs">
                <div className="flex items-center gap-2 text-emerald-200 font-bold">
                  <span className="material-symbols-outlined text-base text-[#85f8c4]">how_to_reg</span>
                  <span>Two-Step Verified Pipeline:</span>
                </div>
                <div className="text-[11px] text-white/90 space-y-1">
                  <div>1. <strong>You Report:</strong> Headcount + GPS / Pointed Map location</div>
                  <div>2. <strong>Admin Enters:</strong> Verified into active CVRPTW dispatch grid</div>
                </div>
              </div>
            </div>

            {/* Submission Form Card */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-[#bccac0]/30 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-[#bccac0]/20">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-2xl text-[#006948]">contactless</span>
                  <div>
                    <h3 className="font-headline font-bold text-lg text-[#131b2e]">
                      Census Intake &amp; Accurate Location Intake
                    </h3>
                    <p className="text-xs text-[#3d4a42]">
                      Specify cluster demographics and exact location so rescue vans can navigate without delay
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#e2f7ec] text-[#006948] hidden sm:inline-block">
                  FSSAI Good Samaritan Protocol
                </span>
              </div>

              <form onSubmit={handleRequestAidSubmit} className="space-y-6">
                {/* 1. Facility Name & Category */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-7 space-y-1">
                    <label className="text-xs font-bold text-[#131b2e] flex items-center justify-between">
                      <span>Facility / Cluster Name</span>
                      <span className="text-[#ba1a1a] text-[11px] font-normal">*Required</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Phagwara Sugar Mill Basti / Goraya Railway Platform 2"
                      value={reqShelterName}
                      onChange={(e) => setReqShelterName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f2f3ff] text-sm font-semibold text-[#131b2e] rounded-xl border border-[#bccac0]/30 focus:outline-none focus:ring-2 focus:ring-[#006948]"
                    />
                  </div>

                  <div className="md:col-span-5 space-y-1">
                    <label className="text-xs font-bold text-[#131b2e]">Cluster Category</label>
                    <select
                      value={reqCategory}
                      onChange={(e) => setReqCategory(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-[#f2f3ff] text-xs font-bold text-[#131b2e] rounded-xl border border-[#bccac0]/30 focus:outline-none focus:ring-2 focus:ring-[#006948]"
                    >
                      <option value="Slum Cluster">Slum Cluster / Basti</option>
                      <option value="Shelter">Government / NGO Night Shelter</option>
                      <option value="Railway Camp">Railway / Transit Station Camp</option>
                      <option value="Brick Kiln">Brick Kiln Migrant Colony</option>
                      <option value="Hospital Ward">Hospital Attendant Enclosure</option>
                      <option value="Orphanage">Child Care / Orphanage</option>
                    </select>
                  </div>
                </div>

                {/* 2. Headcount Demographics Breakdown */}
                <div className="bg-[#f2f3ff] p-5 rounded-xl border border-[#bccac0]/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#131b2e] uppercase tracking-wide flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[#006948] text-base">groups</span>
                      <span>Beneficiary Census Headcount Breakdown</span>
                    </label>
                    <span className="text-[11px] font-bold text-[#006948] bg-emerald-100 px-2 py-0.5 rounded">
                      Vulnerable: {Math.round(((reqChildren + reqElderly) / Math.max(1, reqHeadcount)) * 100)}% Priority
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white p-3 rounded-lg border border-[#bccac0]/30 space-y-1">
                      <label className="text-[11px] font-bold text-[#131b2e] block">Total People Count</label>
                      <input
                        type="number"
                        min="5"
                        max="1200"
                        required
                        value={reqHeadcount}
                        onChange={(e) => {
                          const val = Math.max(1, parseInt(e.target.value, 10) || 0);
                          setReqHeadcount(val);
                        }}
                        className="w-full px-2.5 py-1.5 bg-[#f2f3ff] text-base font-black text-[#006948] font-mono rounded-lg border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#006948]"
                      />
                      <span className="text-[10px] text-[#3d4a42]">All hungry souls needing meals</span>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-[#bccac0]/30 space-y-1">
                      <label className="text-[11px] font-bold text-[#131b2e] block">Children (&lt; 12 yrs)</label>
                      <input
                        type="number"
                        min="0"
                        max={reqHeadcount}
                        value={reqChildren}
                        onChange={(e) => setReqChildren(Math.max(0, parseInt(e.target.value, 10) || 0))}
                        className="w-full px-2.5 py-1.5 bg-[#f2f3ff] text-base font-black text-[#904d00] font-mono rounded-lg border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#904d00]"
                      />
                      <span className="text-[10px] text-[#3d4a42]">Triggers protein &amp; milk tags</span>
                    </div>

                    <div className="bg-white p-3 rounded-lg border border-[#bccac0]/30 space-y-1">
                      <label className="text-[11px] font-bold text-[#131b2e] block">Elderly / Sick (&gt; 60 yrs)</label>
                      <input
                        type="number"
                        min="0"
                        max={reqHeadcount}
                        value={reqElderly}
                        onChange={(e) => setReqElderly(Math.max(0, parseInt(e.target.value, 10) || 0))}
                        className="w-full px-2.5 py-1.5 bg-[#f2f3ff] text-base font-black text-[#006194] font-mono rounded-lg border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#006194]"
                      />
                      <span className="text-[10px] text-[#3d4a42]">Soft diet &amp; digestible grains</span>
                    </div>
                  </div>
                </div>

                {/* 3. Urgency & Food Preparation Preferences */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#131b2e]">Urgency Level</label>
                    <select
                      value={reqUrgency}
                      onChange={(e) => setReqUrgency(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f2f3ff] text-xs font-bold text-[#131b2e] rounded-xl border border-[#bccac0]/30"
                    >
                      <option value="Critical Need (< 1 hr)">🚨 Critical Need (&lt; 1 hr)</option>
                      <option value="High Priority (< 2 hrs)">⚡ High Priority (&lt; 2 hrs)</option>
                      <option value="Evening Dinner (7-9 PM)">🌙 Evening Dinner (7-9 PM)</option>
                      <option value="Morning Breakfast (7-9 AM)">☀️ Morning Breakfast (7-9 AM)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#131b2e]">Preferred Food Preparation</label>
                    <input
                      type="text"
                      value={reqMealType}
                      onChange={(e) => setReqMealType(e.target.value)}
                      placeholder="e.g. Khichdi & Dal or Roti & Sabzi"
                      className="w-full px-3.5 py-2.5 bg-[#f2f3ff] text-xs text-[#131b2e] rounded-xl border border-[#bccac0]/30"
                    />
                  </div>
                </div>

                {/* 4. Reporter Identity & Landmarks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#131b2e]">Your Name (Community Reporter)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Harpreet Kaur / Balwant Singh"
                      value={reqReporterName}
                      onChange={(e) => setReqReporterName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f2f3ff] text-xs font-semibold text-[#131b2e] rounded-xl border border-[#bccac0]/30"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#131b2e]">Contact Phone / WhatsApp</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. +91 98721-44512"
                      value={reqReporterPhone}
                      onChange={(e) => setReqReporterPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f2f3ff] text-xs font-semibold text-[#131b2e] font-mono rounded-xl border border-[#bccac0]/30"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-[#131b2e]">Landmark Directions &amp; Access Notes</label>
                    <textarea
                      rows={2}
                      value={reqNotes}
                      onChange={(e) => setReqNotes(e.target.value)}
                      placeholder="e.g. Behind Mill Gate 4, near municipal tube-well. Van can park near the banyan tree."
                      className="w-full px-3.5 py-2 bg-[#f2f3ff] text-xs text-[#131b2e] rounded-xl border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#006948]"
                    />
                  </div>
                </div>

                {/* 5. Accurate Location Marking: GPS or Interactive Map Pointing */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-headline font-bold text-sm text-[#131b2e] flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[#006948] text-lg">pin_drop</span>
                        <span>Accurate Location Pinpoint (GPS or Map Pointing)</span>
                      </h4>
                      <p className="text-xs text-[#3d4a42]">
                        Use <strong>GPS auto-detect</strong> if on-site, or <strong>point and drag on the map</strong> to specify the exact coordinates
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#85f8c4] text-[#002114]">
                      {reqLocation.method === 'gps' ? '📍 GPS ACTIVE' : '🗺️ MAP POINTED'}
                    </span>
                  </div>

                  <LocationSelector
                    initialLat={reqLocation.lat}
                    initialLng={reqLocation.lng}
                    initialAddress={reqLocation.address}
                    onLocationChange={(loc) => setReqLocation(loc)}
                  />
                </div>

                {/* 6. Submit Button */}
                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#006948] text-white font-headline font-bold text-sm rounded-xl shadow-md hover:bg-[#00855d] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <span className="material-symbols-outlined text-xl">send</span>
                  <span>Transmit Census of People to Admin Desk</span>
                </button>
              </form>
            </div>

            {/* Inbound Community Census Submissions Tracker */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#bccac0]/30 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#bccac0]/20 flex-wrap gap-2">
                <div>
                  <h3 className="font-headline font-bold text-base text-[#131b2e] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#006948] text-xl">history_edu</span>
                    <span>Community People Census Submissions ({communityReports.length})</span>
                  </h3>
                  <p className="text-xs text-[#3d4a42]">
                    Real-time status of reports sent to the Admin Desk for inclusion in the corridor dispatch grid
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-1 rounded bg-amber-100 text-[#904d00] font-bold">
                    ⏳ {communityReports.filter((r) => r.status === 'pending').length} Pending Admin Review
                  </span>
                  <span className="px-2 py-1 rounded bg-emerald-100 text-[#006948] font-bold">
                    ✅ {communityReports.filter((r) => r.status === 'verified_entered').length} Active in Grid
                  </span>
                </div>
              </div>

              {communityReports.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#3d4a42] bg-[#f2f3ff] rounded-xl border border-dashed border-[#bccac0]/40">
                  <span className="material-symbols-outlined text-3xl text-[#3d4a42]/60 mb-1">note_add</span>
                  <p className="font-bold text-[#131b2e]">No community census reports logged yet.</p>
                  <p className="mt-0.5">Use the form above to send an accurate headcount and location to the admin.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {communityReports.map((report) => (
                    <div
                      key={report.id}
                      className="bg-[#faf8ff] p-4 rounded-xl border border-[#bccac0]/30 shadow-xs flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#eaedff] text-[#006194]">
                              {report.category}
                            </span>
                            <h4 className="font-headline font-bold text-sm text-[#131b2e] mt-1 line-clamp-1">
                              {report.facilityName}
                            </h4>
                          </div>

                          {report.status === 'verified_entered' ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0 flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs">check_circle</span>
                              Entered into Grid
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[#904d00] text-[10px] font-bold shrink-0 flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs">hourglass_top</span>
                              Pending Admin
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-[#3d4a42] flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-xs text-[#006948]">pin_drop</span>
                          <span className="truncate">{report.locationAddress}</span>
                        </div>

                        {/* Accurate coordinates & method badge */}
                        <div className="bg-[#f2f3ff] p-2 rounded-lg text-[11px] font-mono flex items-center justify-between border border-[#bccac0]/20">
                          <span className="text-[#006948] font-bold">
                            Lat {report.lat.toFixed(4)}, Lon {report.lng.toFixed(4)}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-white text-[#131b2e] border border-[#bccac0]/30">
                            {report.locationMethod === 'gps' ? '📍 GPS Locked' : '🗺️ Map Pointed'}
                          </span>
                        </div>

                        {/* Headcount breakdown */}
                        <div className="grid grid-cols-3 gap-1.5 text-center pt-1">
                          <div className="bg-white p-1.5 rounded border border-[#bccac0]/20">
                            <span className="text-[9px] text-[#3d4a42] uppercase block font-bold">Total</span>
                            <span className="font-bold text-xs text-[#006948] font-mono">{report.headcount}</span>
                          </div>
                          <div className="bg-white p-1.5 rounded border border-[#bccac0]/20">
                            <span className="text-[9px] text-[#3d4a42] uppercase block font-bold">Children</span>
                            <span className="font-bold text-xs text-[#904d00] font-mono">{report.children}</span>
                          </div>
                          <div className="bg-white p-1.5 rounded border border-[#bccac0]/20">
                            <span className="text-[9px] text-[#3d4a42] uppercase block font-bold">Elderly</span>
                            <span className="font-bold text-xs text-[#006194] font-mono">{report.elderly}</span>
                          </div>
                        </div>

                        {report.notes && (
                          <p className="text-[11px] text-[#3d4a42] italic line-clamp-2 bg-white/70 p-1.5 rounded border border-[#bccac0]/20">
                            "{report.notes}"
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#bccac0]/20 flex items-center justify-between text-[10px] text-[#3d4a42]">
                        <span>Reported by: <strong>{report.reporterName}</strong></span>
                        <span className="font-mono">{report.submittedAt}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SUB-TAB 4: GAMIFIED IMPACT & REWARDS HUB */}
        {activeSubTab === 'rewards' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Top Gamification Hero Card */}
            <div className="bg-gradient-to-r from-[#004b33] via-[#006948] to-[#00855d] text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#85f8c4] text-[#002114] text-xs font-bold uppercase tracking-wider">
                    Donor Gamification Engine
                  </span>
                  <span className="text-emerald-200 text-xs font-medium">FSSAI Certified Annadata</span>
                </div>
                <h2 className="font-headline font-extrabold text-2xl lg:text-3xl text-white tracking-tight">
                  Your Sovereign Food Rescue Scorecard
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                  Every gram of hot meal saved earns you <strong>Nourish Karma Points</strong>, civic tax offsets under IT Act Sec 80G, and state recognition.
                </p>
              </div>

              {/* Live Points, Level & Streak Deck */}
              <div className="flex items-center gap-3 bg-black/35 backdrop-blur-md p-4 rounded-xl border border-white/20 shrink-0">
                <div className="text-center px-2">
                  <div className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">
                    Total Karma
                  </div>
                  <div className="font-headline font-black text-3xl text-amber-300 font-mono">
                    {DEFAULT_DONOR_PROFILE.points.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-white/80">Dignity Points</div>
                </div>

                <div className="h-10 w-px bg-white/20"></div>

                <div className="text-center px-2">
                  <div className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">
                    Current Tier
                  </div>
                  <div className="font-headline font-black text-2xl text-emerald-300">
                    Gold
                  </div>
                  <div className="text-[10px] text-white/80">Level 4 Annadata</div>
                </div>

                <div className="h-10 w-px bg-white/20"></div>

                <div className="text-center px-2">
                  <div className="text-[10px] text-emerald-200 uppercase font-bold tracking-wider">
                    Active Streak
                  </div>
                  <div className="font-headline font-black text-2xl text-orange-400 font-mono flex items-center justify-center gap-0.5">
                    <span>🔥</span> {DEFAULT_DONOR_PROFILE.streakDays}
                  </div>
                  <div className="text-[10px] text-white/80">Days Active</div>
                </div>
              </div>
            </div>

            {/* How Much You Have Saved & Donated (Bento Grid) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-headline font-bold text-lg text-[#131b2e] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#006948] text-xl">savings</span>
                    <span>How Much You Have Saved &amp; Donated</span>
                  </h3>
                  <p className="text-xs text-[#3d4a42]">
                    Verified tracking of meal volume, economic value saved, and ecological offset metrics.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-[#006948] bg-emerald-100 px-2.5 py-1 rounded-md">
                  Audit Hash: 0x8F4A..71E
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-[#bccac0]/30 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[#3d4a42]">
                    <span className="text-xs font-bold uppercase tracking-wider">Total Donated</span>
                    <span className="p-1.5 rounded-lg bg-[#e2f7ec] text-[#006948]">
                      <span className="material-symbols-outlined text-lg">soup_kitchen</span>
                    </span>
                  </div>
                  <div className="mt-3 font-headline font-black text-3xl lg:text-4xl text-[#006948] font-mono">
                    {DEFAULT_DONOR_PROFILE.totalMeals.toLocaleString()}
                  </div>
                  <div className="text-xs text-[#3d4a42] mt-1">
                    <strong>{DEFAULT_DONOR_PROFILE.totalKg} kg</strong> nutritious food distributed
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-[#bccac0]/30 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[#3d4a42]">
                    <span className="text-xs font-bold uppercase tracking-wider">Food Value Saved</span>
                    <span className="p-1.5 rounded-lg bg-[#ffdcc3] text-[#904d00]">
                      <span className="material-symbols-outlined text-lg">currency_rupee</span>
                    </span>
                  </div>
                  <div className="mt-3 font-headline font-black text-3xl lg:text-4xl text-[#904d00] font-mono">
                    ₹{DEFAULT_DONOR_PROFILE.moneySavedInr.toLocaleString()}
                  </div>
                  <div className="text-xs text-[#3d4a42] mt-1">
                    Banquet production capital protected
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-[#bccac0]/30 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[#3d4a42]">
                    <span className="text-xs font-bold uppercase tracking-wider">Municipal Waste Saved</span>
                    <span className="p-1.5 rounded-lg bg-[#eaedff] text-[#006194]">
                      <span className="material-symbols-outlined text-lg">delete_sweep</span>
                    </span>
                  </div>
                  <div className="mt-3 font-headline font-black text-3xl lg:text-4xl text-[#006194] font-mono">
                    ₹{DEFAULT_DONOR_PROFILE.landfillCostSavedInr.toLocaleString()}
                  </div>
                  <div className="text-xs text-[#3d4a42] mt-1">
                    Commercial dumping surcharge avoided
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-[#bccac0]/30 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[#3d4a42]">
                    <span className="text-xs font-bold uppercase tracking-wider">Carbon Offset</span>
                    <span className="p-1.5 rounded-lg bg-[#e2f7ec] text-[#00855d]">
                      <span className="material-symbols-outlined text-lg">co2</span>
                    </span>
                  </div>
                  <div className="mt-3 font-headline font-black text-3xl lg:text-4xl text-[#00855d] font-mono">
                    {(DEFAULT_DONOR_PROFILE.co2DivertedKg / 1000).toFixed(1)} <span className="text-lg">T</span>
                  </div>
                  <div className="text-xs text-[#3d4a42] mt-1">
                    {DEFAULT_DONOR_PROFILE.waterSavedLitres.toLocaleString()} L water preserved
                  </div>
                </div>
              </div>
            </div>

            {/* Unlocked Badges & Honours Strip */}
            <div className="bg-white p-5 rounded-2xl border border-[#bccac0]/30 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-headline font-bold text-base text-[#131b2e] flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-500 text-xl">military_tech</span>
                    <span>Donor Badges &amp; Civic Honours</span>
                  </h4>
                  <p className="text-xs text-[#3d4a42]">
                    Gamified milestones achieved across banquet hygiene, rapid cold-chain handover, and zero spoilage.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-100 text-[#904d00] font-bold text-xs">
                  5 of 6 Unlocked
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[#faf8ff] border border-[#bccac0]/30 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600 text-white flex items-center justify-center shrink-0 shadow">
                    <span className="material-symbols-outlined text-xl">military_tech</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#131b2e] flex items-center gap-1">
                      <span>Sovereign Annadata</span>
                      <span className="text-emerald-600 font-bold">✓</span>
                    </div>
                    <p className="text-[11px] text-[#3d4a42] mt-0.5">Donated over 2,500 hot nutritious meals</p>
                    <span className="text-[9px] uppercase font-bold text-[#006948] mt-1 block">+500 Bonus Pts</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#faf8ff] border border-[#bccac0]/30 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center shrink-0 shadow">
                    <span className="material-symbols-outlined text-xl">thermostat</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#131b2e] flex items-center gap-1">
                      <span>Thermal Guardian 65°C+</span>
                      <span className="text-emerald-600 font-bold">✓</span>
                    </div>
                    <p className="text-[11px] text-[#3d4a42] mt-0.5">100% HACCP temperature compliance</p>
                    <span className="text-[9px] uppercase font-bold text-[#006948] mt-1 block">+300 Bonus Pts</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#faf8ff] border border-[#bccac0]/30 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white flex items-center justify-center shrink-0 shadow">
                    <span className="material-symbols-outlined text-xl">local_fire_department</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#131b2e] flex items-center gap-1">
                      <span>14-Day Zero-Waste Streak</span>
                      <span className="text-emerald-600 font-bold">✓</span>
                    </div>
                    <p className="text-[11px] text-[#3d4a42] mt-0.5">Consecutive daily surplus logging</p>
                    <span className="text-[9px] uppercase font-bold text-[#006948] mt-1 block">+400 Bonus Pts</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#faf8ff] border border-[#bccac0]/30 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-700 text-white flex items-center justify-center shrink-0 shadow">
                    <span className="material-symbols-outlined text-xl">eco</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#131b2e] flex items-center gap-1">
                      <span>Zero Methane Pioneer</span>
                      <span className="text-emerald-600 font-bold">✓</span>
                    </div>
                    <p className="text-[11px] text-[#3d4a42] mt-0.5">Offset over 5,000 kg CO2e emissions</p>
                    <span className="text-[9px] uppercase font-bold text-[#006948] mt-1 block">+250 Bonus Pts</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#faf8ff] border border-[#bccac0]/30 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-blue-600 text-white flex items-center justify-center shrink-0 shadow">
                    <span className="material-symbols-outlined text-xl">bedtime</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#131b2e] flex items-center gap-1">
                      <span>Midnight Rescue Hero</span>
                      <span className="text-emerald-600 font-bold">✓</span>
                    </div>
                    <p className="text-[11px] text-[#3d4a42] mt-0.5">Night surplus dispatched after 22:00</p>
                    <span className="text-[9px] uppercase font-bold text-[#006948] mt-1 block">+350 Bonus Pts</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 opacity-60 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-300 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow">
                    <span className="material-symbols-outlined text-xl">diamond</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-700">Diamond Civic Benefactor</div>
                    <p className="text-[11px] text-gray-500 mt-0.5">Reach 6,000 points &amp; 3,500 meals</p>
                    <span className="text-[9px] uppercase font-bold text-gray-400 mt-1 block">Locked (Next Tier)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Leaderboard Shortcut Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#006948] to-[#131b2e] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-xl bg-amber-400 text-amber-950 material-symbols-outlined text-2xl font-bold">
                  emoji_events
                </span>
                <div>
                  <h4 className="font-headline font-bold text-sm">
                    Global Civic Donor Leaderboard &amp; Tier Rankings
                  </h4>
                  <p className="text-xs text-emerald-100">
                    Your kitchen is currently ranked #4 globally with 4,850 impact points and 1,480 kg saved!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSubTab('leaderboard')}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-bold font-headline shrink-0 flex items-center gap-1 transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <span>View Full Leaderboard</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>

            {/* Donation History with Points & Savings Log */}
            <div className="bg-white p-5 rounded-2xl border border-[#bccac0]/30 shadow-sm space-y-3">
              <DonationHistoryTimeline operations={INITIAL_RESCUE_OPERATIONS} />
            </div>
          </div>
        )}

        {/* SUB-TAB 5: COMMUNITY LEADERBOARD */}
        {activeSubTab === 'leaderboard' && (
          <CommunityLeaderboard
            onOpenDonate={() => setActiveSubTab('donate')}
          />
        )}
      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 max-w-md bg-[#131b2e] text-white p-4 rounded-xl shadow-2xl z-50 flex items-start gap-3 border border-[#bccac0]/40 animate-in slide-in-from-bottom duration-300">
          <span className="material-symbols-outlined text-[#85f8c4] text-2xl mt-0.5">check_circle</span>
          <div className="flex flex-col">
            <span className="text-xs font-bold">{toast.title}</span>
            <span className="text-[11px] text-gray-300">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};
