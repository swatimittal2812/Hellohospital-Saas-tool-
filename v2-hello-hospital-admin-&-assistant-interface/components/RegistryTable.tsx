
import React from 'react';
import { ResourceSchema } from '../types';

interface RegistryTableProps {
  schema: ResourceSchema;
  data: any[];
  onEdit: (item: any) => void;
  onAction: (id: string, action: string) => void;
  onViewProtocol?: (item: any) => void;
  onManageSteps?: (item: any) => void;
  onAssignProtocols?: (doctorId: string) => void;
}

const RegistryTable: React.FC<RegistryTableProps> = ({ 
  schema, 
  data, 
  onEdit, 
  onAction, 
  onViewProtocol,
  onManageSteps,
  onAssignProtocols
}) => {
  const isProtocolView = schema.id === 'protocols';
  const isPatientView = schema.id === 'patients';
  const isDoctorView = schema.id === 'doctors';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            {schema.fields.map((field) => (
              <th key={field.key} className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                {field.label}
              </th>
            ))}
            {isProtocolView && <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Template Steps</th>}
            {isPatientView && <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Enrollment Status</th>}
            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((row) => (
            <tr key={row.id} className="hover:bg-slate-50/50 transition-colors group">
              {schema.fields.map((field) => (
                <td key={field.key} className="px-6 py-4 text-sm">
                  {field.type === 'status' ? (
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                      ['Active', 'Normal'].includes(row[field.key]) ? 'bg-emerald-50 text-emerald-700' : 
                      ['Archived', 'Inactive', 'Completed', 'Concern'].includes(row[field.key]) ? 'bg-amber-50 text-amber-700' :
                      row[field.key] === 'Urgent' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-2 ${['Active', 'Normal'].includes(row[field.key]) ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                      {row[field.key]}
                    </span>
                  ) : (
                    <div className="flex flex-col max-w-xs">
                      <span className="font-semibold text-slate-900 truncate">{row[field.key] || 'N/A'}</span>
                    </div>
                  )}
                </td>
              ))}
              {isProtocolView && (
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center space-x-3">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-100">
                      {row.steps?.length || 0}
                    </span>
                    {row.updatedAt && (
                      <span className="text-[10px] text-slate-400 italic">Mod: {row.updatedAt.split(',')[0]}</span>
                    )}
                  </div>
                </td>
              )}
              {isPatientView && (
                <td className="px-6 py-4 text-sm">
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">{row.protocolName}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 italic">LMP/Started: {row.startDate}</span>
                    <div className="mt-1">
                      {row.consentObtained ? (
                        <span className="inline-flex items-center text-[9px] font-bold text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                          ✓ Consent Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[9px] font-bold text-red-600 uppercase bg-red-50 px-2 py-0.5 rounded border border-red-100 animate-pulse">
                          ! Missing Consent
                        </span>
                      )}
                    </div>
                  </div>
                </td>
              )}
              <td className="px-6 py-4 text-sm text-right whitespace-nowrap">
                <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {onViewProtocol && isPatientView && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); onViewProtocol(row); }} 
                      className="px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
                    >
                      Protocol Instance
                    </button>
                  )}
                  {onAssignProtocols && isDoctorView && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); onAssignProtocols(row.id); }} 
                      className="px-3 py-1.5 text-blue-600 hover:bg-blue-50 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
                    >
                      Assign Protocols
                    </button>
                  )}
                  <button 
                    onClick={(e) => { e.stopPropagation(); onEdit(row); }} 
                    className="px-3 py-1.5 text-slate-500 hover:bg-slate-50 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
                  >
                    Edit
                  </button>
                  {row.status === 'Active' && (
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        const actionLabel = isProtocolView ? 'Archive' : isPatientView ? 'Discharge' : 'Disable';
                        onAction(row.id, actionLabel); 
                      }}
                      className="px-3 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors text-amber-600 hover:bg-amber-50"
                    >
                      {isProtocolView ? 'Archive' : isPatientView ? 'Discharge' : 'Disable'}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <div className="p-16 text-center text-slate-400 italic">No records configured.</div>
      )}
    </div>
  );
};

export default RegistryTable;
