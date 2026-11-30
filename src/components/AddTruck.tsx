import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AddTruck({ onAdded, isClosed }: { onAdded: () => void, isClosed: boolean }) {
  const [truckNo, setTruckNo] = useState('');
  const [color, setColor] = useState('red');
  const [bagCount, setBagCount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!truckNo || !bagCount) return;
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];

    const { error } = await supabase
      .from('truck_entries')
      .insert([{
        plan_date: today,
        truck_no: truckNo,
        color: color,
        bag_count: parseInt(bagCount),
        status: 'loading'
      }]);

    setLoading(false);
    if (!error) {
      setTruckNo('');
      setBagCount('');
      onAdded();
    } else {
      alert('Error adding truck: ' + error.message);
    }
  };

  if (isClosed) return <div className="bg-gray-100 p-4 rounded-xl text-center text-gray-500 font-bold">Plan is closed for today.</div>;

  return (
    <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Add Truck Entry 📦</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <input type="text" placeholder="Truck No (e.g. QA-123)" value={truckNo} onChange={(e) => setTruckNo(e.target.value)} required className="border p-2 rounded-lg" />
        
        <select value={color} onChange={(e) => setColor(e.target.value)} className="border p-2 rounded-lg bg-white">
          <option value="red">Red</option>
          <option value="gray">Gray</option>
          <option value="mix">Mix</option>
        </select>

        <input type="number" placeholder="Bag Count" value={bagCount} onChange={(e) => setBagCount(e.target.value)} required className="border p-2 rounded-lg" />
        
        <button type="submit" disabled={loading} className="bg-green-600 text-white font-bold py-2 rounded-lg disabled:opacity-50">
          {loading ? 'Adding...' : 'Add Truck'}
        </button>
      </div>
    </form>
  );
}
