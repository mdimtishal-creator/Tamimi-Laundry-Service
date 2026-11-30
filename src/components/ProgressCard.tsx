export default function ProgressCard({ plan, entries }: { plan: any, entries: any[] }) {
  if (!plan) return null;

  const loadedRed = entries.filter(e => e.color === 'red' || e.color === 'mix').reduce((sum, e) => sum + e.bag_count, 0);
  const loadedGray = entries.filter(e => e.color === 'gray' || e.color === 'mix').reduce((sum, e) => sum + e.bag_count, 0);

  const deliveredRed = entries.filter((e) => (e.color === 'red' || e.color === 'mix') && e.status === 'delivered').reduce((sum, e) => sum + e.bag_count, 0);
  const deliveredGray = entries.filter((e) => (e.color === 'gray' || e.color === 'mix') && e.status === 'delivered').reduce((sum, e) => sum + e.bag_count, 0);

  const redProgress = plan.target_red ? Math.min((loadedRed / plan.target_red) * 100, 100) : 0;
  const grayProgress = plan.target_gray ? Math.min((loadedGray / plan.target_gray) * 100, 100) : 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Today's Progress</h2>
      
      {/* Red Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="font-semibold text-red-600">Red Bags (Loaded: {loadedRed} / Target: {plan.target_red})</span>
          <span className="text-green-600 font-bold">✅ Delivered: {deliveredRed}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div className="bg-red-500 h-2.5 rounded-full" style={{ width: `${redProgress}%` }}></div>
        </div>
      </div>

      {/* Gray Progress */}
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span className="font-semibold text-gray-600">Gray Bags (Loaded: {loadedGray} / Target: {plan.target_gray})</span>
          <span className="text-green-600 font-bold">✅ Delivered: {deliveredGray}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div className="bg-gray-500 h-2.5 rounded-full" style={{ width: `${grayProgress}%` }}></div>
        </div>
      </div>
    </div>
  );
}
