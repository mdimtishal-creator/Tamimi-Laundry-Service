import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Dashboard from './pages/Dashboard';
import Supervisor from './pages/Supervisor';

export default function App() {
  const [plan, setPlan] = useState<any>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // URL se page check karo (default dashboard rahega)
  const [currentPage, setCurrentPage] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('page') === 'entry' ? 'entry' : 'dashboard';
  });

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

  const navigateTo = (page: 'dashboard' | 'entry') => {
    setCurrentPage(page);
    const url = new URL(window.location.href);
    if (page === 'dashboard') {
      url.searchParams.delete('page');
    } else {
      url.searchParams.set('page', page);
    }
    window.history.pushState({}, '', url.toString());
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-xl font-bold">Loading QACC Laundry...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <header className="max-w-4xl mx-auto mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-800">QACC Laundry</h1>
            <p className="text-gray-500 font-semibold">Tamimi Group — {today}</p>
          </div>
          
          {/* Navigation Tabs */}
          <div className="flex bg-gray-200 p-1 rounded-lg w-full md:w-auto">
            <button 
              onClick={() => navigateTo('dashboard')}
              className={`flex-1 md:flex-none px-6 py-2 rounded-md font-bold text-sm transition-all ${currentPage === 'dashboard' ? 'bg-white shadow text-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
            >
              👨‍💼 Manager Dashboard
            </button>
            <button 
              onClick={() => navigateTo('entry')}
              className={`flex-1 md:flex-none px-6 py-2 rounded-md font-bold text-sm transition-all ${currentPage === 'entry' ? 'bg-white shadow text-green-600' : 'text-gray-600 hover:text-gray-800'}`}
            >
              🚚 Supervisor Entry
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        {currentPage === 'dashboard' ? (
          <Dashboard plan={plan} entries={entries} fetchData={fetchData} />
        ) : (
          <Supervisor plan={plan} entries={entries} fetchData={fetchData} />
        )}
      </main>
    </div>
  );
}
