import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function TargetCard({ plan, onUpdate }: { plan: any, onUpdate: () => void }) {
  const [red, setRed] = useState(plan?.target_red || '');
  const [gray, setGray] = useState(plan?.target_gray || '');
  const [saving, setSaving] = useState(false);

  const saveTarget = async () => {
    if (!red && !gray) return;
    setSaving(true);
    const today = new Date().toISOString().split('T')[0];
    
    const { error } = await supabase
      .from('daily_plans')
      .upsert({ 
        plan_date: today, 
        target_red: parseInt(red) || 0, 
        target_gray: parseInt(gray) || 0,
        is_closed: false 
      }, { onConflict: 'plan_date' });

    setSaving(false);
    if (!error) onUpdate();
    else alert('Error saving demand: ' + error.message);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-lg font-bold text-slate-800 mb-1">Today's Demand</h2>
      <p className="text-slate-500 text-sm mb-4">Enter required bags from Supervisor.</p>
      
      <div className="flex gap-4 mb-5">
        <div className="flex-1">
          <label className="block text-sm text-slate-600 font-bold mb-2">Red Bags Required</label>
          <input type="number" value={red} onChange={(e) => setRed(e.target.value)} disabled={plan?.is_closed} className="w-full border border-slate-300 p-3 rounded-xl bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-lg font-semibold" placeholder="0" />
        </div>
        <div className="flex-1">
          <label className="block text-sm text-slate-600 font-bold mb-2">Gray Bags Required</label>
          <input type="number" value={gray} onChange={(e) => setGray(e.target.value)} disabled={plan?.is_closed} className="w-full border border-slate-300 p-3 rounded-xl bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-lg font-semibold" placeholder="0" />
        </div>
      </div>
      <button onClick={saveTarget} disabled={saving || plan?.is_closed} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold disabled:opacity-50 transition-colors shadow-sm">
        {saving ? 'Saving...' : plan?.is_closed ? 'Plan Closed' : 'Update Demand'}
      </button>
    </div>
  );
}
