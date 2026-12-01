import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import TruckCard from '../components/TruckCard';
import ProgressCard from '../components/ProgressCard';

export default function Supervisor({ plan, entries, fetchData }: { plan: any, entries: any[], fetchData: () => void }) {
  const [truckNo, setTruckNo] = useState('');
  const [color, setColor] = useState('red');
  const [bagCount, setBagCount] = useState('');
  const [supervisorName, setSupervisorName] = useState('');
  const [shift, setShift] = useState('Day');
  const [loading, setLoading] = useState(false);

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
      supervisor_name: `${supervisorName} (${shift})`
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

  // Filter Trucks
  const pendingTrucks = entries.filter(e => e.status === 'loading');
  const deliveredTrucks = entries.filter(e => e.status === 'delivered');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {plan && (
        <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 shadow-sm">
          <h3 className="text-blue-800 font-bold mb-2">Today's Demand Summary</h3>
          <ProgressCard plan={plan} entries={entries} />
        </div>
      )}

      {/* Supervisor Info */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <label className="block text-sm font-bold text-slate-700 mb-1">Your Name (Supervisor)</label>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Enter your name" 
            value={supervisorName} 
            onChange={handleNameChange} 
            className="flex-1 border p-3 rounded-lg bg-yellow-50 font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400" 
          />
          <select value={shift} onChange={(e) => setShift(e.target.value)} className="border p-3 rounded-lg bg-slate-50 font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-400">
            <option value="Day">Day Shift</option>
            <option value="Night">Night Shift</option>
          </select>
        </div>
      </div>

      {/* Add Truck Form */}
      {isClosed ? (
        <div className="bg-slate-200 p-6 rounded-xl text-center text-slate-600 font-bold text-lg border border-slate-300">
          🔒 Plan is closed for today by Manager.
        </div>
      ) : (
        <form onSubmit={handleAddTruck} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Add Loaded Truck Entry 📦</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <input type="text" placeholder="Truck No (e.g. QA-123)" value={truckNo} onChange={(e) => setTruckNo(e.target.value)} required className="border p-3 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
            <select value={color} onChange={(e) => setColor(e.target.value)} className="border p-3 rounded-lg bg-white text-lg focus:outline-none focus:ring-2 focus:ring-blue-400">
              <option value="red">Red Bags</option>
              <option value="gray">Gray Bags</option>
              <option value="mix">Mix Bags</option>
            </select>
            <input type="number" placeholder="Bag Count" value={bagCount} onChange={(e) => setBagCount(e.target.value)} required className="border p-3 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-green-600 text-white font-bold text-lg py-3 rounded-lg disabled:opacity-50 shadow-md hover:bg-green-700 transition-colors">
            {loading ? 'Adding...' : 'Add Entry'}
          </button>
        </form>
      )}

      {/* PENDING TRUCKS */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-lg font-bold text-amber-600 flex items-center gap-2">⏳ Waiting to be Emptied</h2>
          <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">
            {pendingTrucks.length} Trucks
          </span>
        </div>
        
        {pendingTrucks.length === 0 ? (
          <div className="text-center text-slate-400 py-6 font-medium">No trucks are currently waiting.</div>
        ) : (
          <div className="space-y-3">
            {pendingTrucks.map((entry) => (
              <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={isClosed} />
            ))}
          </div>
        )}
      </div>

      {/* DELIVERED TRUCKS */}
      {deliveredTrucks.length > 0 && (
        <div className="bg-slate-50 p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-2">
            <h2 className="text-lg font-bold text-emerald-600 flex items-center gap-2">✅ Emptied Trucks</h2>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
              {deliveredTrucks.length} Trucks
            </span>
          </div>
          
          <div className="space-y-3 opacity-80">
            {deliveredTrucks.map((entry) => (
              <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={isClosed} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
