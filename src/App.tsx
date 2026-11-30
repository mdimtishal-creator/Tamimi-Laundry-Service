import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import TargetCard from './components/TargetCard';
import ProgressCard from './components/ProgressCard';
import AddTruck from './components/AddTruck';
import TruckCard from './components/TruckCard';
import DailyCloser from './components/DailyCloser';

export default function App() {
  const [plan, setPlan] = useState<any>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch Plan
    const { data: planData } = await supabase
      .from('daily_plans')
      .select('*')
      .eq('plan_date', today)
      .single();

    // Fetch Trucks
    const { data: entriesData } = await supabase
      .from('truck_entries')
      .select('*')
      .eq('plan_date', today)
      .order('created_at', { ascending: false });

    setPlan(planData || null);
    setEntries(entriesData || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    // Realtime Subscription
    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-xl font-bold">Loading QACC Laundry...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <header className="max-w-5xl mx-auto mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-800">QACC Laundry</h1>
          <p className="text-gray-500 font-semibold">Tamimi Group — {today}</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column - Manager Settings & Progress */}
        <div className="md:col-span-1 space-y-6">
          <TargetCard plan={plan} onUpdate={fetchData} />
          <ProgressCard plan={plan} entries={entries} />
          <DailyCloser plan={plan} entries={entries} onUpdate={fetchData} />
        </div>

        {/* Right Column - Supervisor Entries */}
        <div className="md:col-span-2 space-y-6">
          <AddTruck onAdded={fetchData} isClosed={plan?.is_closed} />
          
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
                  <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={plan?.is_closed} />
                ))}
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}
