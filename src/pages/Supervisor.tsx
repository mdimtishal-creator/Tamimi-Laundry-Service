
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import TruckCard from '../components/TruckCard';

export default function Supervisor({ plan, entries, fetchData }: { plan: any, entries: any[], fetchData: () => void }) {
  const [truckNo, setTruckNo] = useState('');
  const [color, setColor] = useState('red');
  const [bagCount, setBagCount] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [shift, setShift] = useState('Day');
  const [loading, setLoading] = useState(false);

  // Browser mein naam save karo taaki baar baar na dalna pade
  useEffect(() => {
    const savedName = localStorage.getItem('supervisor_name');
    if (savedName) setSupervisorName(savedName);
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSupervisorName(e.target.value);
    localStorage.setItem('supervisor_name', e.target.value);
  };

  const handleAddTruck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!truckNo || !bagCount || !supervisorName) {
      alert('Please enter Supervisor Name, Truck No, and Bag Count!');
      return;
    }
    
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];

    const { error } = await supabase.from('truck_entries').insert([{
      plan_date: today,
      truck_no: truckNo,
      color: color,
      bag_count: parseInt(bagCount),
      status: 'loading',
      supervisor_name: `${supervisorName} (${shift})` // Naam ke sath shift bhi save hoga
    }]);

    setLoading(false);
    if (!error) {
      setTruckNo('');
      setBagCount('');
      fetchData();
    } else {
      alert('Error adding truck: ' + error.message);
    }
  };

  const isClosed = plan?.is_closed;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Supervisor Info Header */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <label className="block text-sm font-bold text-gray-700 mb-1">Your Name (Supervisor)</label>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Enter your name" 
            value={supervisorName} 
            onChange={handleNameChange} 
            className="flex-1 border p-2 rounded-lg bg-yellow-50 font-semibold text-gray-800" 
          />
          <select value={shift} onChange={(e) => setShift(e.target.value)} className="border p-2 rounded-lg bg-gray-50 font-bold">
            <option value="Day">Day Shift</option>
            <option value="Night">Night Shift</option>
          </select>
        </div>
        <p className="text-xs text-gray-500 mt-1">Your name will be saved automatically for next time.</p>
      </div>

      {/* Add Truck Form */}
      {isClosed ? (
        <div className="bg-gray-100 p-6 rounded-xl text-center text-gray-600 font-bold text-lg">
          🔒 Plan is closed for today by Manager.
        </div>
      ) : (
        <form onSubmit={handleAddTruck} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Add Truck Entry 📦</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <input type="text" placeholder="Truck No (e.g. QA-123)" value={truckNo} onChange={(e) => setTruckNo(e.target.value)} required className="border p-3 rounded-lg text-lg" />
            <select value={color} onChange={(e) => setColor(e.target.value)} className="border p-3 rounded-lg bg-white text-lg">
              <option value="red">Red Bags</option>
              <option value="gray">Gray Bags</option>
              <option value="mix">Mix Bags</option>
            </select>
            <input type="number" placeholder="Bag Count" value={bagCount} onChange={(e) => setBagCount(e.target.value)} required className="border p-3 rounded-lg text-lg" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-green-600 text-white font-bold text-lg py-3 rounded-lg disabled:opacity-50 shadow-md">
            {loading ? 'Adding...' : 'Add Truck'}
          </button>
        </form>
      )}

      {/* Trucks List */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-800">Today's Trucks</h2>
          <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">
            {entries.length} Trucks
          </span>
        </div>
        
        {entries.length === 0 ? (
          <div className="text-center text-gray-500 py-8">No trucks added yet today.</div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry) => (
              <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={isClosed} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
