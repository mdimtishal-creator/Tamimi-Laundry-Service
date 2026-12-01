// ... (Imports aur baaki logic same rahega)
      {/* PENDING TRUCKS (Loading) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          {/* Yahan words change kiye hain */}
          <h2 className="text-lg font-bold text-amber-600 flex items-center gap-2">🚚 Trucks in Transit</h2>
          <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded">
            {pendingTrucks.length} Trucks
          </span>
        </div>
        
        {pendingTrucks.length === 0 ? (
          <div className="text-center text-gray-500 py-4">No trucks currently out.</div>
        ) : (
          <div className="space-y-2">
            {pendingTrucks.map((entry) => (
              <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={isClosed} />
            ))}
          </div>
        )}
      </div>

      {/* DELIVERED TRUCKS (Completed) */}
      {deliveredTrucks.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 opacity-75">
          <div className="flex justify-between items-center mb-4">
             {/* Yahan words change kiye hain */}
            <h2 className="text-lg font-bold text-emerald-600 flex items-center gap-2">✅ Emptied & Returned</h2>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded">
              {deliveredTrucks.length} Trucks
            </span>
          </div>
          
          <div className="space-y-2">
            {deliveredTrucks.map((entry) => (
              <TruckCard key={entry.id} entry={entry} onUpdate={fetchData} isClosed={isClosed} />
            ))}
          </div>
        </div>
      )}
// ...
