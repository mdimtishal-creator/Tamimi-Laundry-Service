// ... (Imports same rahenge)
export default function Dashboard({ plan, entries, fetchData }: { plan: any, entries: any[], fetchData: () => void }) {
  const pendingTrucks = entries.filter(e => e.status === 'loading');
  const deliveredTrucks = entries.filter(e => e.status === 'delivered');

  return (
    <div className="space-y-6">
      {/* Target aur Progress same rahenge */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TargetCard plan={plan} onUpdate={fetchData} />
        <ProgressCard plan={plan} entries={entries} />
      </div>

      <DailyCloser plan={plan} entries={entries} onUpdate={fetchData} />

      {/* Live Status */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Live Vehicle Status</h2>
        
        <div className="mb-6">
          {/* Yahan words change kiye hain */}
          <h3 className="text-sm font-bold text-amber-600 mb-3 flex items-center gap-2 uppercase tracking-wide">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span> 🚚 Trucks in Transit (Loaded & Sent)
          </h3>
          {pendingTrucks.length === 0 ? (
            <p className="text-slate-400 text-sm italic bg-slate-50 p-3 rounded-lg border border-slate-100">No trucks are currently out.</p>
          ) : (
            <div className="space-y-2">
              {pendingTrucks.map((entry) => (
                <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={plan?.is_closed} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-bold text-emerald-600 mb-3 flex items-center gap-2 uppercase tracking-wide">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> ✅ Trucks Emptied & Returned
          </h3>
          {deliveredTrucks.length === 0 ? (
            <p className="text-slate-400 text-sm italic bg-slate-50 p-3 rounded-lg border border-slate-100">No vehicles completed yet.</p>
          ) : (
            <div className="space-y-2 opacity-80">
              {deliveredTrucks.map((entry) => (
                <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={plan?.is_closed} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
