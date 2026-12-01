import TargetCard from '../components/TargetCard';
import ProgressCard from '../components/ProgressCard';
import DailyCloser from '../components/DailyCloser';
import TruckCard from '../components/TruckCard';

export default function Dashboard({ plan, entries, fetchData }: { plan: any, entries: any[], fetchData: () => void }) {
  const pendingTrucks = entries.filter(e => e.status === 'loading');
  const deliveredTrucks = entries.filter(e => e.status === 'delivered');

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
        <h2 className="text-xl font-bold text-blue-800">Manager Dashboard</h2>
        <p className="text-blue-600 text-sm">Set today's target and monitor live progress.</p>
      </div>
      
      {/* Target Set karo aur Progress dekho */}
      <TargetCard plan={plan} onUpdate={fetchData} />
      <ProgressCard plan={plan} entries={entries} />
      <DailyCloser plan={plan} entries={entries} onUpdate={fetchData} />

      {/* Dashboard par bhi trucks dikhenge (Live Status) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Live Truck Status</h2>
        
        <div className="mb-4">
          <h3 className="text-md font-bold text-red-600 mb-2">⏳ Loading (Pending)</h3>
          {pendingTrucks.length === 0 ? (
            <p className="text-gray-500 text-sm">No trucks currently loading.</p>
          ) : (
            <div className="space-y-2">
              {pendingTrucks.map((entry) => (
                <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={plan?.is_closed} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-md font-bold text-green-600 mb-2">✅ Delivered (Empty)</h3>
          {deliveredTrucks.length === 0 ? (
            <p className="text-gray-500 text-sm">No trucks delivered yet.</p>
          ) : (
            <div className="space-y-2 opacity-75">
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
