import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Dashboard from './pages/Dashboard';
import Supervisor from './pages/Supervisor';

export default function App() {
  const [plan, setPlan] = useState<any>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) return <div className="min-h-screen flex items-center justify-center text-xl font-bold text-blue-600">Loading Tamimi Laundry...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans flex flex-col justify-between">
      <div>
        <header className="max-w-4xl mx-auto mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 pb-4">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Tamimi Laundry</h1>
              <p className="text-slate-500 font-medium text-sm mt-1">Daily Operations — {today}</p>
            </div>
            
            {/* Professional Tabs */}
            <div className="flex bg-slate-200 p-1 rounded-xl w-full md:w-auto shadow-inner">
              <button 
                onClick={() => navigateTo('dashboard')}
                className={`flex-1 md:flex-none px-8 py-2.5 rounded-lg font-bold text-sm transition-all duration-200 ${currentPage === 'dashboard' ? 'bg-white shadow text-blue-700' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Dashboard
              </button>
              <button 
                onClick={() => navigateTo('entry')}
                className={`flex-1 md:flex-none px-8 py-2.5 rounded-lg font-bold text-sm transition-all duration-200 ${currentPage === 'entry' ? 'bg-white shadow text-blue-700' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Entry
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

      {/* FOOTER / INTRO SECTION */}
      <footer className="mt-16 pb-6 text-center text-slate-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="h-px w-16 bg-slate-300"></div>
          <span className="font-bold text-slate-600 tracking-wide uppercase text-xs">Tamimi Group</span>
          <div className="h-px w-16 bg-slate-300"></div>
        </div>
        <p className="font-medium text-slate-600">
          Designed & Developed with 💙 by <span className="font-bold text-blue-600">Mohd Imtishal</span>
        </p>
        <p className="text-xs mt-1 text-slate-400">
          © {new Date().getFullYear()} All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}
