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

  const isDelivered = entry.status === 'delivered';
  const colorBadge = entry.color === 'red' ? 'bg-red-100 text-red-700' : entry.color === 'gray' ? 'bg-gray-200 text-gray-800' : 'bg-purple-100 text-purple-700';

  return (
    <div className={`p-4 rounded-lg border flex justify-between items-center mb-2 ${isDelivered ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}>
      <div>
        <div className="font-bold text-gray-800 flex items-center gap-2">
          🚚 {entry.truck_no}
          <span className={`text-xs px-2 py-1 rounded-full uppercase font-bold ${colorBadge}`}>{entry.color}</span>
        </div>
        <div className="text-sm text-gray-600 mt-1">{entry.bag_count} Bags</div>
        
        {/* Supervisor Name Yahan Dikhega */}
        {entry.supervisor_name && (
          <div className="text-xs text-blue-600 font-semibold mt-1 bg-blue-50 inline-block px-2 py-1 rounded">
            👤 {entry.supervisor_name}
          </div>
        )}
      </div>
      <div>
        {isDelivered ? (
          <span className="text-green-600 font-bold text-sm">✅ Delivered</span>
        ) : (
          <button onClick={markEmpty} disabled={isClosed} className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm font-semibold hover:bg-blue-200 disabled:opacity-50">
            Mark Empty
          </button>
        )}
      </div>
    </div>
  );
}
