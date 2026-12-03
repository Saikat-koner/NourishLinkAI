import React, { useState, useEffect } from 'react';
import { CensusNode, CommunityCensusReport } from '../types.ts';
import { LocationSelector } from './LocationSelector.tsx';
import { validateCensusNode } from '../utils/rescueMath.ts';

interface AddCensusNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddNode: (node: CensusNode, reportId?: string) => void;
  initialReport?: CommunityCensusReport | null;
}

export const AddCensusNodeModal: React.FC<AddCensusNodeModalProps> = ({
  isOpen,
  onClose,
  onAddNode,
  initialReport = null,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CensusNode['category']>('Shelter');
  const [headcount, setHeadcount] = useState(60);
  const [children, setChildren] = useState(15);
  const [elderly, setElderly] = useState(10);
  const [urgency, setUrgency] = useState('High Priority');
  const [coordinatorName, setCoordinatorName] = useState('');
  const [coordinatorPhone, setCoordinatorPhone] = useState('');
  const [locationAddress, setLocationAddress] = useState('GT Road, Jalandhar Bypass, Punjab');
  const [lat, setLat] = useState(31.3260);
  const [lng, setLng] = useState(75.5762);
  const [locationMethod, setLocationMethod] = useState<'gps' | 'map'>('map');
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (initialReport) {
      setName(initialReport.facilityName);
      setCategory(initialReport.category);
      setHeadcount(initialReport.headcount);
      setChildren(initialReport.children);
      setElderly(initialReport.elderly);
      setUrgency(initialReport.urgency);
      setCoordinatorName(initialReport.reporterName);
      setCoordinatorPhone(initialReport.reporterPhone);
      setLocationAddress(initialReport.locationAddress);
      setLat(initialReport.lat);
      setLng(initialReport.lng);
      setLocationMethod(initialReport.locationMethod === 'gps' ? 'gps' : 'map');
    } else {
      // Default reset if adding blank
      setName('');
      setCategory('Shelter');
      setHeadcount(60);
      setChildren(15);
      setElderly(10);
      setUrgency('High Priority');
      setCoordinatorName('');
      setCoordinatorPhone('');
      setLocationAddress('GT Road, Jalandhar Bypass, Punjab');
      setLat(31.3260);
      setLng(75.5762);
      setLocationMethod('map');
    }
  }, [initialReport, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateCensusNode({
      name,
      headcount,
      coordinator: coordinatorName,
      lat,
      lng,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const newNode: CensusNode = {
      id: `node-${Date.now()}`,
      code: `NODE PB-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      category,
      location: locationAddress,
      headcount,
      children,
      elderly,
      urgency,
      coordinator: `${coordinatorName.trim()} (${coordinatorPhone.trim() || 'Scout Verified'})`,
      coordinates: `Lat ${lat.toFixed(4)}, Lon ${lng.toFixed(4)}`,
      lat,
      lng,
      locationMethod,
      timestamp: new Date().toLocaleTimeString(),
    };

    onAddNode(newNode, initialReport?.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-[#131b2e] max-w-xl w-full rounded-2xl p-6 shadow-2xl space-y-4 border border-[#bccac0]/40 my-8 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-2 border-b border-[#bccac0]/20">
          <div className="flex items-center gap-2 text-[#006948] dark:text-[#85f8c4]">
            <span className="material-symbols-outlined text-2xl">person_pin_circle</span>
            <div>
              <h3 className="font-headline font-bold text-lg text-[#131b2e] dark:text-white">
                {initialReport ? 'Verify & Enter Community Census Report' : 'Add New Community Need Census Node'}
              </h3>
              <p className="text-xs text-[#3d4a42] dark:text-[#94a3b8]">
                {initialReport
                  ? `Entering data submitted by community member: ${initialReport.reporterName}`
                  : 'Register unhoused camp, hospital shelter, or migrant settlement'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#3d4a42] dark:text-[#94a3b8] hover:text-[#131b2e] dark:hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>

        {/* Pre-filled from community submission highlight */}
        {initialReport && (
          <div className="p-3 bg-[#f5fff7] dark:bg-emerald-950/30 border border-[#85f8c4] rounded-xl text-xs space-y-1">
            <div className="flex items-center justify-between font-bold text-[#006948] dark:text-[#85f8c4]">
              <span className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">how_to_reg</span>
                <span>Submitted by Community Reporter: {initialReport.reporterName} ({initialReport.reporterPhone})</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-[#85f8c4] text-[#002114] text-[10px] font-mono">
                {initialReport.locationMethod === 'gps' ? '📍 GPS DETECTED' : '🗺️ POINTED ON MAP'}
              </span>
            </div>
            <p className="text-[#3d4a42] dark:text-[#94a3b8] text-[11px] leading-relaxed">
              Coordinates ({initialReport.lat.toFixed(4)}, {initialReport.lng.toFixed(4)}) were accurately marked by the community person. Review the map below, make fine adjustments if needed, and confirm entry into the active CVRPTW dispatch matrix.
            </p>
            {initialReport.notes && (
              <p className="text-[11px] italic text-[#131b2e] dark:text-white pt-0.5">
                Field Note: "{initialReport.notes}"
              </p>
            )}
          </div>
        )}

        {errors.length > 0 && (
          <div className="p-3 rounded-lg bg-[#ffdad6] text-[#93000a] text-xs space-y-1 border border-[#ba1a1a]/30">
            {errors.map((err, idx) => (
              <div key={idx} className="flex items-center gap-1.5 font-semibold">
                <span className="material-symbols-outlined text-xs">error</span>
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#131b2e] dark:text-white">Shelter / Community Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Model Town Slum Feeding Hub"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-[#f2f3ff] dark:bg-[#0f172a] text-xs text-[#131b2e] dark:text-white font-semibold rounded-lg border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#006948]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#131b2e] dark:text-white">Facility Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 bg-[#f2f3ff] dark:bg-[#0f172a] text-xs text-[#131b2e] dark:text-white font-semibold rounded-lg border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#006948]"
              >
                <option value="Shelter">Civil Shelter / Rain Basera</option>
                <option value="Railway Camp">Railway Flyover Camp</option>
                <option value="Brick Kiln">Brick Kiln Worker Colony</option>
                <option value="Slum Cluster">Slum &amp; Informal Settlement</option>
                <option value="Hospital Ward">Hospital Dependent Relatives</option>
                <option value="Orphanage">Child Care / Orphanage Hub</option>
              </select>
            </div>
          </div>

          {/* Headcount Metrics */}
          <div className="grid grid-cols-3 gap-2.5 bg-[#eaedff]/50 dark:bg-[#1e293b]/50 p-3 rounded-xl border border-[#bccac0]/20">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-[#131b2e] dark:text-white block">
                Total Headcount
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                required
                value={headcount}
                onChange={(e) => setHeadcount(parseInt(e.target.value, 10) || 1)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#131b2e] text-xs text-[#131b2e] dark:text-white font-mono font-bold rounded-lg border border-[#bccac0]/30"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-[#006948] dark:text-[#85f8c4] block">
                Children &lt;7 yrs
              </label>
              <input
                type="number"
                min="0"
                max={headcount}
                value={children}
                onChange={(e) => setChildren(parseInt(e.target.value, 10) || 0)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#131b2e] text-xs text-[#006948] dark:text-[#85f8c4] font-mono font-bold rounded-lg border border-[#bccac0]/30"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-[#904d00] dark:text-amber-400 block">
                Elderly &gt;60 yrs
              </label>
              <input
                type="number"
                min="0"
                max={headcount}
                value={elderly}
                onChange={(e) => setElderly(parseInt(e.target.value, 10) || 0)}
                className="w-full px-2.5 py-1.5 bg-white dark:bg-[#131b2e] text-xs text-[#904d00] dark:text-amber-400 font-mono font-bold rounded-lg border border-[#bccac0]/30"
              />
            </div>
          </div>

          {/* Coordinator Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#131b2e] dark:text-white">Field Coordinator / Reporter</label>
              <input
                type="text"
                required
                placeholder="e.g. Gurmeet Kaur (Khalsa Aid)"
                value={coordinatorName}
                onChange={(e) => setCoordinatorName(e.target.value)}
                className="w-full px-3 py-2 bg-[#f2f3ff] dark:bg-[#0f172a] text-xs text-[#131b2e] dark:text-white rounded-lg border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#006948]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[#131b2e] dark:text-white">Contact Mobile Number</label>
              <input
                type="text"
                placeholder="+91 98140-XXXXX"
                value={coordinatorPhone}
                onChange={(e) => setCoordinatorPhone(e.target.value)}
                className="w-full px-3 py-2 bg-[#f2f3ff] dark:bg-[#0f172a] text-xs text-[#131b2e] dark:text-white font-mono rounded-lg border border-[#bccac0]/30 focus:outline-none focus:ring-1 focus:ring-[#006948]"
              />
            </div>
          </div>

          {/* Accurate Location Selector with Pointing & GPS */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-[#131b2e] dark:text-white">
                Accurate Geographic Coordinate (Pointing / GPS)
              </label>
              <span className="text-[10px] text-[#006948] dark:text-[#85f8c4] font-bold">
                {locationMethod === 'gps' ? '📍 GPS Position' : '🗺️ Pointed on Map'}
              </span>
            </div>
            <LocationSelector
              initialLat={lat}
              initialLng={lng}
              initialAddress={locationAddress}
              onLocationChange={(loc) => {
                setLat(loc.lat);
                setLng(loc.lng);
                setLocationAddress(loc.address);
                setLocationMethod(loc.method);
              }}
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#bccac0]/20">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-bold text-[#3d4a42] dark:text-[#94a3b8] hover:bg-[#f2f3ff] dark:hover:bg-[#1e293b] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#006948] text-white text-xs font-bold rounded-lg shadow-sm hover:bg-[#00855d] transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-base">add_task</span>
              <span>
                {initialReport ? 'Confirm & Lock into Corridor Grid' : 'Register & Add to Census Matrix'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
