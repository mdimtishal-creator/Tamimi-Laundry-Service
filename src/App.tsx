import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Supervisor from './pages/Supervisor';
// import Dashboard from './pages/Dashboard'; // Manager dashboard abhi hide rakha hai

export default function App() {
  const [plan, setPlan] = useState<any>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  const fetchData = async () => {
    setLoading(true);
    const { data: planData } = await supabase.from('daily_plans').select('*').eq('plan_date', today).single();
    const { data: entriesData } = await supabase.from('truck_entries').select('*').eq('plan_date', today).order('created_at', { ascending: false });
    setPlan(planData || null);
    setEntries(entriesData || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const channel = supabase.channel('schema-db-changes').on('postgres_changes', { event: '*', schema: 'public' }, () => {
      fetchData();
    }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-xl font-bold">Loading QACC Laundry...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <header className="max-w-2xl mx-auto mb-6 text-center border-b pb-4">
        <h1 className="text-3xl font-extrabold text-gray-800">QACC Laundry</h1>
        <p className="text-gray-500 font-semibold mt-1">Supervisor Portal — {today}</p>
      </header>

      <main>
        {/* Filhal sirf Supervisor page khulega */}
        <Supervisor plan={plan} entries={entries} fetchData={fetchData} />
      </main>
    </div>
  );
}
