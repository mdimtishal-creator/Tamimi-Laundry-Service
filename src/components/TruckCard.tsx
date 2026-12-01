import { supabase } from '../lib/supabase';

export default function TruckCard({ entry, onUpdate, isClosed }: { entry: any, onUpdate: () => void, isClosed: boolean }) {
  const markEmpty = async () => {
    const { error } = await supabase
      .from('truck_entries')
      .update({ status: 'delivered', marked_empty_at: new Date().toISOString() })
      .eq('id', entry.id);

    if (!error) onUpdate();
    else alert('Error updating truck: ' + error.message);
  };

  const deleteEntry = async () => {
    if (window.confirm("Are you sure you want to delete this truck entry? This cannot be undone.")) {
      const { error } = await supabase.from('truck_entries').delete().eq('id', entry.id);
      if (!error) onUpdate();
      else alert('Error deleting entry: ' + error.message);
    }
  };

  const isDelivered = entry.status === 'delivered';
  const colorBadge = entry.color === 'red' ? 'bg-red-100 text-red-700' : entry.color === 'gray' ? 'bg-gray-200 text-gray-800' : 'bg-purple-100 text-purple-700';

  return (
    <div className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${isDelivered ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-amber-300 shadow-sm'}`}>
      <div>
        <div className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
          🚚 {entry.truck_no}
          <span className={`text-xs px-2 py-1 rounded-full uppercase font-bold ${colorBadge}`}>{entry.color}</span>
        </div>
        <div className="text-md font-bold text-slate-700 mt-1">{entry.bag_count} Bags</div>
        
        {entry.supervisor_name && (
          <div className="text-xs text-blue-700 font-semibold mt-2 bg-blue-100 inline-block px-2 py-1 rounded-md">
            👤 {entry.supervisor_name}
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-2">
        {/* Delete Button (Sirf tab dikhega jab empty na hua ho) */}
        {!isDelivered && (
          <button 
            onClick={deleteEntry}
            disabled={isClosed}
            className="bg-red-100 text-red-600 px-3 py-2.5 rounded-lg hover:bg-red-200 disabled:opacity-50 transition-colors"
            title="Delete Entry"
          >
            🗑️
          </button>
        )}

        {isDelivered ? (
          <span className="text-emerald-700 font-extrabold text-sm border-2 border-emerald-600 px-4 py-2 rounded-lg bg-emerald-100 uppercase tracking-wide">
            ✅ Emptied
          </span>
        ) : (
          <button 
            onClick={markEmpty} 
            disabled={isClosed} 
            className="w-full md:w-auto bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-700 disabled:opacity-50 shadow transition-colors"
          >
            Mark as Emptied
          </button>
        )}
      </div>
    </div>
  );
}
