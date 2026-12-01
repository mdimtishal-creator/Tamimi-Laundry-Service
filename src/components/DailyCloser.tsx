import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function DailyCloser({ plan, entries, onUpdate }: { plan: any, entries: any[], onUpdate: () => void }) {
  const [showReport, setShowReport] = useState(false);
  const [closing, setClosing] = useState(false);

  const todayDate = plan?.plan_date || new Date().toISOString().split('T')[0];

  const closeDay = async () => {
    if (!window.confirm('Are you sure you want to close the day? No more trucks can be added.')) return;
    
    setClosing(true);
    
    try {
      // Upsert use kar rahe hain taaki agar pehle target set nahi hua tha, 
      // toh plan khud ban jaye aur close ho jaye.
      const { error } = await supabase
        .from('daily_plans')
        .upsert({ 
          plan_date: todayDate, 
          is_closed: true, 
          closed_at: new Date().toISOString() 
        }, { onConflict: 'plan_date' });

      if (error) throw error;

      setShowReport(true); // Report show karo
      onUpdate(); // Data refresh karo
    } catch (error: any) {
      alert('Error closing day: ' + error.message);
    } finally {
      setClosing(false); // Button ko wapas normal karo
    }
  };

  const totalBags = entries.reduce((sum, e) => sum + e.bag_count, 0);
  const deliveredBags = entries.filter(e => e.status === 'delivered').reduce((sum, e) => sum + e.bag_count, 0);
  const pendingTrucks = entries.filter(e => e.status === 'loading');
  const deliveredTrucks = entries.filter(e => e.status === 'delivered');

  return (
    <>
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg border border-slate-700">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">Daily Closer 🌙</h2>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-slate-800 p-4 rounded-xl">
            <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Total Bags Loaded</div>
            <div className="text-3xl font-extrabold">{totalBags}</div>
          </div>
          <div className="bg-slate-800 p-4 rounded-xl">
            <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Bags Emptied</div>
            <div className="text-3xl font-extrabold text-emerald-400">{deliveredBags}</div>
          </div>
        </div>
        
        {plan?.is_closed ? (
          <div className="space-y-3">
            <div className="text-center font-bold text-yellow-400 bg-yellow-400/10 py-3 rounded-lg border border-yellow-400/20">
              🔒 Day is Closed
            </div>
            <button onClick={() => setShowReport(true)} className="w-full bg-slate-700 text-white font-bold py-2 rounded-lg hover:bg-slate-600 transition">
              View Day Report 📄
            </button>
          </div>
        ) : (
          <button onClick={closeDay} disabled={closing} className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition shadow-md disabled:opacity-50">
            {closing ? 'Generating Report...' : 'Close Day & Generate Report'}
          </button>
        )}
      </div>

      {/* PROFESSIONAL REPORT MODAL */}
      {showReport && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="bg-slate-900 text-white p-6 text-center">
              <h2 className="text-2xl font-extrabold tracking-tight">Day End Report</h2>
              <p className="text-slate-400 text-sm mt-1">{todayDate}</p>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Target vs Actual */}
              <div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Demand vs Actual</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                    <div className="text-xs text-slate-500 font-semibold mb-1">Red Bags (Loaded/Target)</div>
                    <div className="text-lg font-bold text-slate-800">
                      {entries.filter(e => e.color === 'red' || e.color === 'mix').reduce((s, e) => s + e.bag_count, 0)} / {plan?.target_red || 0}
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                    <div className="text-xs text-slate-500 font-semibold mb-1">Gray Bags (Loaded/Target)</div>
                    <div className="text-lg font-bold text-slate-800">
                      {entries.filter(e => e.color === 'gray' || e.color === 'mix').reduce((s, e) => s + e.bag_count, 0)} / {plan?.target_gray || 0}
                    </div>
                  </div>
                </div>
              </div>

              {/* Truck Stats */}
              <div className="flex gap-4">
                <div className="flex-1 border border-emerald-200 rounded-lg p-3 bg-emerald-50">
                  <div className="text-xs text-emerald-600 font-semibold mb-1">✅ Emptied Trucks</div>
                  <div className="text-xl font-bold text-emerald-700">{deliveredTrucks.length}</div>
                </div>
                <div className="flex-1 border border-amber-200 rounded-lg p-3 bg-amber-50">
                  <div className="text-xs text-amber-600 font-semibold mb-1">⏳ Pending Trucks</div>
                  <div className="text-xl font-bold text-amber-700">{pendingTrucks.length}</div>
                </div>
              </div>

              {/* Pending Trucks Detail */}
              {pendingTrucks.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-red-500 uppercase tracking-wider mb-2">⚠️ Trucks Not Emptied</h3>
                  <div className="border border-red-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-red-50 text-red-700">
                        <tr>
                          <th className="px-3 py-2 font-bold">Truck No</th>
                          <th className="px-3 py-2 font-bold">Bags</th>
                          <th className="px-3 py-2 font-bold">Supervisor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-red-100">
                        {pendingTrucks.map((t, i) => (
                          <tr key={i} className="bg-white">
                            <td className="px-3 py-2 font-bold text-slate-800">{t.truck_no}</td>
                            <td className="px-3 py-2 font-medium">{t.bag_count} ({t.color})</td>
                            <td className="px-3 py-2 text-xs text-slate-600">{t.supervisor_name}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button onClick={() => setShowReport(false)} className="bg-slate-800 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-900 transition">
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
