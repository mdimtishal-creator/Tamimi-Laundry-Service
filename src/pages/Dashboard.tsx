import TargetCard from '../components/TargetCard';
import ProgressCard from '../components/ProgressCard';
import DailyCloser from '../components/DailyCloser';
import TruckCard from '../components/TruckCard';

export default function Dashboard({ plan, entries, fetchData }: { plan: any, entries: any[], fetchData: () => void }) {
  const pendingTrucks = entries.filter(e => e.status === 'loading');
  const deliveredTrucks = entries.filter(e => e.status === 'delivered');

  return (
    <div className="space-y-6">
      
      {/* Target aur Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TargetCard plan={plan} onUpdate={fetchData} />
        <ProgressCard plan={plan} entries={entries} />
      </div>

      <DailyCloser plan={plan} entries={entries} onUpdate={fetchData} />

      {/* Live Status Board */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-extrabold text-slate-800 mb-4 border-b pb-2">Live Vehicle Status</h2>
        
        {/* PENDING SECTION */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-amber-600 mb-3 flex items-center gap-2 uppercase tracking-wide">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> ⏳ Waiting to be Emptied
          </h3>
          {pendingTrucks.length === 0 ? (
            <p className="text-slate-400 text-sm italic bg-slate-50 p-4 rounded-lg border border-slate-100">No trucks are currently waiting.</p>
          ) : (
            <div className="space-y-3">
              {pendingTrucks.map((entry) => (
                <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={plan?.is_closed} />
              ))}
            </div>
          )}
        </div>

        {/* DELIVERED SECTION */}
        <div>
          <h3 className="text-sm font-bold text-emerald-600 mb-3 flex items-center gap-2 uppercase tracking-wide border-t pt-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> ✅ Emptied Trucks
          </h3>
          {deliveredTrucks.length === 0 ? (
            <p className="text-slate-400 text-sm italic bg-slate-50 p-4 rounded-lg border border-slate-100">No vehicles emptied yet.</p>
          ) : (
            <div className="space-y-3 opacity-80">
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
