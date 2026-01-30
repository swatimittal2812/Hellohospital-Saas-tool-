
import React, { useState, useMemo, useEffect } from 'react';
import { Conversation, Message, ConversationStatus } from '../types';
import { clinicalKnowledge } from '../store';

interface InboxViewProps {
  conversations: Conversation[];
  patients: any[];
  onUpdateConversation: (id: string, updates: Partial<Conversation>) => Promise<void>;
}

interface WorkflowDraft {
  trigger: string;
  messageType: 'Button' | 'List' | 'Media' | 'Text' | 'Handoff';
  content: string;
  options?: string[];
  nextAction: string;
  priority: 'Low' | 'Medium' | 'High' | 'Emergency';
}

const InboxView: React.FC<InboxViewProps> = ({ conversations, patients, onUpdateConversation }) => {
  const [selectedId, setSelectedId] = useState<string | null>(conversations[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [localNote, setLocalNote] = useState('');

  const selectedConversation = useMemo(
    () => conversations.find((c) => c.id === selectedId),
    [conversations, selectedId]
  );

  useEffect(() => {
    setLocalNote(selectedConversation?.internalNote || '');
  }, [selectedId, selectedConversation]);

  /**
   * THE WORKFLOW ENGINE (CORE LOGIC)
   * This parses patient intent and retrieves the factual answer 
   * from the "Clinical Knowledge Base" (store.ts).
   */
  const workflowDraft = useMemo((): WorkflowDraft | null => {
    if (!selectedConversation) return null;
    const lastMsg = selectedConversation.messages[selectedConversation.messages.length - 1];
    if (lastMsg?.sender !== 'Patient') return null;

    const text = lastMsg.text.toLowerCase();
    
    // 1. EMERGENCY TRIAGE (Safety First)
    if (clinicalKnowledge.triage.emergency.some(k => text.includes(k))) {
      return {
        trigger: "Critical: Emergency Detection",
        messageType: "Handoff",
        content: "System alert: Potential clinical risk detected. Automation suspended. Triage nurse alerted.",
        nextAction: "Critical Human Escalation",
        priority: 'Emergency'
      };
    }

    // 2. TRIGGER: BOOK APPOINTMENT
    if (text.includes("book") || text.includes("appointment")) {
      return {
        trigger: "Keyword: Book Appointment",
        messageType: "Button",
        content: "Please choose what you would like to do:",
        options: ["Select Doctor", "View Timings", "Talk to Assistant"],
        nextAction: "Route based on button selection",
        priority: 'Medium'
      };
    }

    // 3. TRIGGER: SELECT DOCTOR (Interactive List)
    if (text.includes("select doctor") || text.includes("choose doctor")) {
      return {
        trigger: "Button Trigger: Select Doctor",
        messageType: "List",
        content: "Please select a doctor:",
        options: clinicalKnowledge.doctors.map(d => d.name), // Strictly from PDF source
        nextAction: "Show doctor availability or escalate if missing",
        priority: 'Low'
      };
    }

    // 4. TRIGGER: TIMINGS (Exact PDF Match)
    if (text.includes("timing") || text.includes("availability") || text.includes("when")) {
      const clinic = clinicalKnowledge.clinics[0];
      return {
        trigger: "Keyword: Timings",
        messageType: "Text",
        content: `Clinic Timings (Verified Source): ${clinic.timings}`,
        options: ["Book Appointment", "Location", "Talk to Assistant"],
        nextAction: "Route based on button selection",
        priority: 'Low'
      };
    }

    // 5. TRIGGER: LOCATION
    if (text.includes("location") || text.includes("where") || text.includes("address")) {
      const clinic = clinicalKnowledge.clinics[0];
      return {
        trigger: "Intent: Location Request",
        messageType: "Button",
        content: `Facility Address: ${clinic.location}`,
        options: ["Get Directions", "View Map"],
        nextAction: "Send Google Maps Link",
        priority: 'Low'
      };
    }

    // DEFAULT FALLBACK
    return {
      trigger: "Unknown Intent / Knowledge Gap",
      messageType: "Handoff",
      content: "I'm sorry, I don't have that information in my manual. Connecting you to a care assistant.",
      nextAction: "Manual Intervention Required",
      priority: 'Medium'
    };
  }, [selectedConversation]);

  const handleSaveNote = async () => {
    if (!selectedId) return;
    await onUpdateConversation(selectedId, { 
      internalNote: localNote,
      noteUpdatedAt: new Date().toLocaleString()
    });
  };

  return (
    <div className="flex bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm h-[calc(100vh-220px)] min-h-[550px]">
      {/* Pane 1: Automation Queue */}
      <div className="w-80 border-r border-slate-200 flex flex-col bg-slate-50/30">
        <div className="p-4 border-b border-slate-200 bg-white">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Workflow Queue</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search active intents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
            <svg className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {conversations.filter(c => c.patientName.toLowerCase().includes(searchQuery.toLowerCase())).map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`w-full text-left p-4 transition-all hover:bg-white flex flex-col space-y-2 border-l-4 ${
                selectedId === c.id 
                  ? 'bg-white shadow-sm z-10 border-l-blue-600' 
                  : 'border-l-transparent hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="font-bold text-sm text-slate-900 truncate">{c.patientName}</span>
                <span className="text-[10px] text-slate-400 font-medium">{c.timestamp}</span>
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-1 italic">"{c.lastMessage}"</p>
              <div className="flex items-center space-x-2 mt-1">
                 <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold border uppercase tracking-widest ${
                   c.status === 'Urgent' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-100 text-slate-500 border-slate-200'
                 }`}>{c.status}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Pane 2: Interaction Hub */}
      <div className="flex-1 flex flex-col bg-white border-r border-slate-100 relative">
        {selectedConversation ? (
          <>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-20">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-blue-50 text-blue-600 border border-blue-100 shadow-sm">
                  {selectedConversation.patientName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 leading-tight">{selectedConversation.patientName}</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{selectedConversation.protocolName}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[9px] font-bold bg-emerald-50 text-emerald-600 px-2 py-1 rounded border border-emerald-100 uppercase tracking-widest animate-pulse">Live Intent Detection</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/10">
              {selectedConversation.messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'Assistant' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] ${m.sender === 'Assistant' ? 'text-right' : 'text-left'}`}>
                    <div className="flex items-center space-x-2 mb-1 px-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{m.sender}</span>
                      <span className="text-[9px] text-slate-300 font-medium">{m.timestamp}</span>
                    </div>
                    <div className={`px-4 py-2.5 rounded-2xl text-[13px] shadow-sm leading-relaxed ${
                      m.sender === 'Assistant' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                    }`}>
                      {m.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* THE EXECUTION ENGINE (Overlay) */}
            {workflowDraft && (
              <div className={`p-6 bg-slate-900 text-white rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom-10 transition-all duration-500 z-30 ${
                workflowDraft.priority === 'Emergency' ? 'ring-4 ring-red-500 ring-inset' : ''
              }`}>
                <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                  <div className="flex items-center space-x-2">
                    <div className={`w-6 h-6 rounded flex items-center justify-center ${
                      workflowDraft.priority === 'Emergency' ? 'bg-red-500' : 'bg-blue-500 shadow-lg shadow-blue-500/50'
                    }`}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest">
                      Automation Draft Engine <span className="mx-2 opacity-30">|</span> 
                      <span className={workflowDraft.priority === 'Emergency' ? 'text-red-400' : 'text-blue-400'}>{workflowDraft.priority} Priority</span>
                    </h4>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button className="text-[9px] font-bold text-slate-500 hover:text-white uppercase transition-colors">Discard</button>
                    <button className="text-[9px] font-bold text-blue-400 hover:text-blue-300 uppercase transition-colors">Manual Edit</button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-[11px] mb-6">
                  <div>
                    <span className="text-slate-500 uppercase font-bold tracking-tighter block mb-1">Triggering Intent</span>
                    <p className="font-bold text-slate-100 tracking-wide">{workflowDraft.trigger}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 uppercase font-bold tracking-tighter block mb-1">WhatsApp Template</span>
                    <p className="font-bold text-emerald-400 tracking-widest uppercase">{workflowDraft.messageType}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500 uppercase font-bold tracking-tighter block mb-1">Content (Source: Clinical Knowledge Base)</span>
                    <div className="bg-white/5 p-3 rounded-lg border border-white/10 text-slate-200 italic leading-relaxed text-[12px] shadow-inner font-medium">
                      "{workflowDraft.content}"
                    </div>
                  </div>
                  {workflowDraft.options && (
                    <div className="col-span-2">
                       <span className="text-slate-500 uppercase font-bold tracking-tighter block mb-2">Follow-up Interactive Options</span>
                       <div className="flex flex-wrap gap-2">
                         {workflowDraft.options.map(opt => (
                           <span key={opt} className="px-2.5 py-1.5 bg-blue-600/20 rounded border border-blue-500/30 text-[9px] font-bold text-blue-300 uppercase tracking-widest shadow-sm">
                             {opt}
                           </span>
                         ))}
                       </div>
                    </div>
                  )}
                  <div className="col-span-2">
                    <span className="text-slate-500 uppercase font-bold tracking-tighter block mb-1">Next Expected Action</span>
                    <p className="font-bold text-emerald-400 tracking-wide uppercase flex items-center">
                      <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                      {workflowDraft.nextAction}
                    </p>
                  </div>
                </div>

                <button 
                  className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all active:scale-95 shadow-xl ${
                    workflowDraft.priority === 'Emergency' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'
                  }`}
                >
                  {workflowDraft.messageType === 'Handoff' ? 'Confirm Urgent Handoff' : 'Execute Workflow interaction'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-300">
             <p className="italic text-sm">Select a thread to engage the engine.</p>
          </div>
        )}
      </div>

      {/* Pane 3: Facts (For Internal Audit) */}
      <div className="w-72 flex flex-col bg-white">
        {selectedConversation ? (
          <div className="flex-1 flex flex-col overflow-y-auto divide-y divide-slate-100">
            <div className="p-5">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Registry Context</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-tighter mb-0.5">Assigned Provider</label>
                  <p className="text-sm font-bold text-slate-800">{selectedConversation.doctorName}</p>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-tighter mb-0.5">Care Pathway</label>
                  <p className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-100 inline-block mt-1">
                    {selectedConversation.protocolName}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 bg-slate-50/30">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Verified Knowledge Base</label>
              <div className="space-y-3">
                 <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[10px] font-bold text-slate-700 uppercase tracking-tighter">Timings</p>
                      <span className="text-[7px] font-bold text-emerald-600 bg-emerald-50 px-1 rounded">FACT</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-tight italic">"{clinicalKnowledge.clinics[0].timings}"</p>
                 </div>
                 <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[10px] font-bold text-slate-700 uppercase tracking-tighter">Location</p>
                      <span className="text-[7px] font-bold text-emerald-600 bg-emerald-50 px-1 rounded">FACT</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-tight italic">"{clinicalKnowledge.clinics[0].location}"</p>
                 </div>
              </div>
            </div>

            <div className="p-5 flex-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Assistant Triage Notes</label>
              <textarea
                value={localNote}
                onChange={(e) => setLocalNote(e.target.value)}
                className="w-full min-h-[140px] p-3 text-[12px] border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none shadow-inner bg-white mb-4"
                placeholder="Log context for clinical staff..."
              />
              <button
                onClick={handleSaveNote}
                className="w-full py-2.5 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-slate-800 transition-all shadow-lg active:scale-95"
              >
                Sync Triage Note
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-center bg-slate-50/10 italic text-[11px] text-slate-400">
            Select a thread.
          </div>
        )}
      </div>
    </div>
  );
};

export default InboxView;
