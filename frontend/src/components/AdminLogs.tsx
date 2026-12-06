import { ShieldCheck } from 'lucide-react';
import type { AuditLogEntry } from '../types';

interface AdminLogsProps {
  logs: AuditLogEntry[];
}

export function AdminLogs({ logs }: AdminLogsProps) {
  return (
    <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0px_#000]">
      <div className="flex items-center gap-2.5 pb-4 border-b-4 border-black">
        <div className="p-2 border-2 border-black bg-[#A78BFA]">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-black uppercase">Super Admin Audit Logs</h2>
          <p className="text-xs font-bold text-neutral-600">
            Restricted access: teguhe@gmail.com
          </p>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-black bg-[#F4F0EA]">
              <th className="p-3 font-black uppercase text-xs">Timestamp</th>
              <th className="p-3 font-black uppercase text-xs">User</th>
              <th className="p-3 font-black uppercase text-xs">Action</th>
              <th className="p-3 font-black uppercase text-xs">Detail</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center font-bold text-neutral-600">
                  No audit logs recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-b border-black/20 hover:bg-[#FFFDF5]">
                  <td className="p-3 font-mono text-xs">{log.timestamp}</td>
                  <td className="p-3 font-bold">{log.userEmail}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 border border-black bg-[#FACC15] text-xs font-black">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3 font-medium">{log.detail}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
