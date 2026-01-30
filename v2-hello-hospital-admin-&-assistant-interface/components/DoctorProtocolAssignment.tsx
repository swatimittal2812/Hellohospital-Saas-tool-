
import React, { useState, useMemo, useEffect } from 'react';

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  clinic: string;
}

interface Protocol {
  id: string;
  name: string;
  category: string;
}

interface Mapping {
  protocolId: string;
  isEnabled: boolean;
}

interface DoctorProtocolAssignmentProps {
  doctors: Doctor[];
  protocols: Protocol[];
  initialAssignments: Record<string, Mapping[]>; // Record<doctorId, Mapping[]>
  onSave: (doctorId: string, mappings: Mapping[]) => Promise<void>;
  preselectedDoctorId?: string | null;
}

const DoctorProtocolAssignment: React.FC<DoctorProtocolAssignmentProps> = ({
  doctors,
  protocols,
  initialAssignments,
  onSave,
  preselectedDoctorId
}) => {
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(preselectedDoctorId || doctors[0]?.id || null);
  const [localMappings, setLocalMappings] = useState<Record<string, Mapping[]>>(initialAssignments);
  const [searchTerm, setSearchTerm] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success'>('idle');

  useEffect(() => {
    if (preselectedDoctorId) {
      setSelectedDoctorId(preselectedDoctorId);
    }
  }, [preselectedDoctorId]);

  useEffect(() => {
    setLocalMappings(initialAssignments);
  }, [initialAssignments]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter(d => 
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      d.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [doctors, searchTerm]);

  const selectedDoctor = useMemo(
    () => doctors.find(d => d.id === selectedDoctorId),
    [doctors, selectedDoctorId]
  );

  const currentMappings = useMemo(
    () => (selectedDoctorId ? localMappings[selectedDoctorId] || [] : []),
    [localMappings, selectedDoctorId]
  );

  const handleToggleAssignment = (protocolId: string) => {
    if (!selectedDoctorId) return;
    
    setLocalMappings(prev => {
      const doctorMappings = prev[selectedDoctorId] || [];
      const exists = doctorMappings.find(m => m.protocolId === protocolId);
      
      let nextMappings: Mapping[];
      if (exists) {
        nextMappings = doctorMappings.filter(m => m.protocolId !== protocolId);
      } else {
        nextMappings = [...doctorMappings, { protocolId, isEnabled: true }];
      }
      
      return { ...prev, [selectedDoctorId]: nextMappings };
    });
    setSaveStatus('idle');
  };

  const handleSave = async () => {
    if (selectedDoctorId) {
      setSaveStatus('saving');
      await onSave(selectedDoctorId, currentMappings);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  return (
    <div className="flex bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm h-[calc(100vh-250px)]">
      {/* Left Panel: Doctor Selector */}
      <div className="w-1/3 border-r border-slate-200 flex flex-col bg-slate-50/30">
        <div className="p-4 border-b border-slate-200 bg-white">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Select Provider</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search providers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
            <svg className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredDoctors.map(doctor => (
            <button
              key={doctor.id}
              onClick={() => {
                setSelectedDoctorId(doctor.id);
                setSaveStatus('idle');
              }}
              className={`w-full text-left p-4 transition-all ${
                selectedDoctorId === doctor.id
                  ? 'bg-white shadow-sm ring-1 ring-inset ring-slate-200 z-10 border-l-4 border-l-blue-600' 
                  : 'hover:bg-slate-50'
              }`}
            >
              <div className="font-bold text-slate-900 text-sm">{doctor.name}</div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">{doctor.specialty} • {doctor.clinic}</div>
              <div className="mt-2">
                <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                  {localMappings[doctor.id]?.length || 0} Protocols Assigned
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel: Protocol Assignment */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedDoctor ? (
          <>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h3 className="font-bold text-slate-900 leading-tight">Protocol Assignments</h3>
                <p className="text-xs text-slate-500 mt-0.5">Managing protocols for <span className="font-semibold text-slate-800">{selectedDoctor.name}</span></p>
              </div>
              <div className="flex items-center space-x-4">
                {saveStatus === 'success' && (
                  <span className="text-emerald-600 text-xs font-bold animate-pulse">
                    ✓ Changes Persisted
                  </span>
                )}
                <button
                  onClick={handleSave}
                  disabled={saveStatus === 'saving'}
                  className={`px-6 py-2 text-white text-sm font-bold rounded-xl shadow-lg transition-all active:scale-95 flex items-center ${
                    saveStatus === 'saving' ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100'
                  }`}
                >
                  {saveStatus === 'saving' ? 'Saving...' : 'Save Mappings'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/20">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest w-16 text-center">Assign</th>
                      <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Protocol Template</th>
                      <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {protocols.map(protocol => {
                      const isAssigned = !!currentMappings.find(m => m.protocolId === protocol.id);
                      return (
                        <tr key={protocol.id} className={`transition-colors ${isAssigned ? 'bg-blue-50/30' : 'hover:bg-slate-50/50'}`}>
                          <td className="px-6 py-4 text-center">
                            <input
                              type="checkbox"
                              checked={isAssigned}
                              onChange={() => handleToggleAssignment(protocol.id)}
                              className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-sm font-semibold ${isAssigned ? 'text-slate-900' : 'text-slate-500'}`}>{protocol.name}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{protocol.category}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-400 italic text-sm">
            Select a provider from the left panel to begin mapping.
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorProtocolAssignment;
