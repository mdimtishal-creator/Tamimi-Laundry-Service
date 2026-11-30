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
    else alert('Error saving target: ' + error.message);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Set Daily Targets</h2>
      <div className="flex gap-4 mb-4">
        <div className="flex-1">
          <label className="block text-sm text-red-600 font-semibold mb-1">Red Bags</label>
          <input type="number" value={red} onChange={(e) => setRed(e.target.value)} disabled={plan?.is_closed} className="w-full border p-2 rounded-lg" placeholder="0" />
        </div>
        <div className="flex-1">
          <label className="block text-sm text-gray-600 font-semibold mb-1">Gray Bags</label>
          <input type="number" value={gray} onChange={(e) => setGray(e.target.value)} disabled={plan?.is_closed} className="w-full border p-2 rounded-lg" placeholder="0" />
        </div>
      </div>
      <button onClick={saveTarget} disabled={saving || plan?.is_closed} className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold disabled:opacity-50">
        {saving ? 'Saving...' : plan?.is_closed ? 'Plan Closed' : 'Update Targets'}
      </button>
    </div>
  );
}
