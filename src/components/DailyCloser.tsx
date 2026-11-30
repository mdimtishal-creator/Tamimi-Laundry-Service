import { supabase } from '../lib/supabase';

export default function DailyCloser({ plan, entries, onUpdate }: { plan: any, entries: any[], onUpdate: () => void }) {
  const closeDay = async () => {
    if (!window.confirm('Are you sure you want to close the day? No more trucks can be added.')) return;
    
    const { error } = await supabase
      .from('daily_plans')
      .update({ is_closed: true, closed_at: new Date().toISOString() })
      .eq('plan_date', plan.plan_date);

    if (!error) onUpdate();
    else alert('Error closing day: ' + error.message);
  };

  const totalBags = entries.reduce((sum, e) => sum + e.bag_count, 0);
  const deliveredBags = entries.filter(e => e.status === 'delivered').reduce((sum, e) => sum + e.bag_count, 0);

  return (
    <div className="bg-gray-800 text-white p-6 rounded-xl shadow-sm">
      <h2 className="text-lg font-bold mb-4">Daily Closer 🌙</h2>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-700 p-4 rounded-lg">
          <div className="text-gray-400 text-sm">Total Trucks</div>
          <div className="text-2xl font-bold">{entries.length}</div>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg">
          <div className="text-gray-400 text-sm">Total Bags Loaded</div>
          <div className="text-2xl font-bold">{totalBags}</div>
        </div>
        <div className="bg-gray-700 p-4 rounded-lg col-span-2">
          <div className="text-gray-400 text-sm">Bags Delivered (Emptied)</div>
          <div className="text-2xl font-bold text-green-400">{deliveredBags}</div>
        </div>
      </div>
      
      {plan?.is_closed ? (
        <div className="text-center font-bold text-yellow-400">🔒 Day is Closed</div>
      ) : (
        <button onClick={closeDay} className="w-full bg-red-600 text-white font-bold py-2 rounded-lg hover:bg-red-700 transition">
          Close Day
        </button>
      )}
    </div>
  );
}
