
import React from 'react';
import { PosOrder, OrderItem } from '../../types';
import { OUTLETS } from '../../services/mockData';
import { Clock, CheckCircle, ChefHat, Martini, AlertCircle, Star, Crown, MapPin } from 'lucide-react';

interface KDSProps {
  orders: PosOrder[];
  onCompleteOrder: (orderId: string) => void;
  isBar?: boolean;
}

const KDS: React.FC<KDSProps> = ({ orders, onCompleteOrder, isBar = false }) => {
  // Filter only active orders
  const activeOrders = orders.filter(o => o.status === 'Sent');

  return (
    <div className="h-full flex flex-col animate-fadeIn bg-zinc-950 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-light text-zinc-100 flex items-center gap-3">
            {isBar ? <Martini className="w-6 h-6 text-amber-500" /> : <ChefHat className="w-6 h-6 text-amber-500" />}
            {isBar ? 'Mixology Stream' : 'Kitchen Stream'}
        </h2>
        <div className="flex gap-6 text-xs font-medium text-zinc-500 uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> On Time
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Expedite
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Late
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-4">
        {activeOrders.map(order => {
          const elapsedMinutes = Math.floor((Date.now() - order.timestamp) / 60000);
          
          // Determine if it's an amenity or task-based order (often indicated by room ID without Table ID, or specific item names)
          const isAmenity = order.items.some(i => i.name.includes('Welcome') || i.name.includes('VIP'));
          const outletName = OUTLETS.find(o => o.id === order.outletId)?.name || 'Unknown Outlet';
          
          let statusBorder = 'border-zinc-800';
          let timeColor = 'text-zinc-400';
          let bgClass = 'bg-zinc-900';
          
          if (isAmenity) {
              statusBorder = 'border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)]';
              bgClass = 'bg-gradient-to-b from-amber-950/30 to-zinc-900';
          } else {
              if (elapsedMinutes > 15) {
                  statusBorder = 'border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.1)]';
                  timeColor = 'text-amber-500';
              }
              if (elapsedMinutes > 25) {
                  statusBorder = 'border-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.1)]';
                  timeColor = 'text-rose-500';
              }
          }

          return (
            <div key={order.id} className={`${bgClass} border ${statusBorder} rounded-xl shadow-lg flex flex-col min-h-[300px] transition-all relative overflow-hidden`}>
              
              {isAmenity && (
                  <div className="absolute top-0 right-0 bg-amber-500 text-black text-[9px] font-bold px-2 py-1 rounded-bl-lg flex items-center gap-1">
                      <Crown className="w-3 h-3" /> VIP AMENITY
                  </div>
              )}

              <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex justify-between items-start">
                <div>
                  <div className="font-bold text-xl text-zinc-200">
                      {order.roomId ? (
                          <span className="flex items-center gap-2"><Star className="w-4 h-4 text-amber-500" /> Room {order.roomId}</span>
                      ) : (
                          <span>{isBar ? 'Tab' : 'Table'} {order.tableId?.replace('t', '')}</span>
                      )}
                  </div>
                  <div className="text-xs text-zinc-500 font-mono">#{order.id.slice(-4)}</div>
                  {/* Outlet Tag */}
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded w-fit border border-zinc-700">
                      <MapPin className="w-3 h-3" /> {outletName}
                  </div>
                </div>
                <div className={`flex items-center gap-1 font-mono text-lg bg-zinc-950 px-2 py-1 rounded border border-zinc-800 ${timeColor}`}>
                  <Clock className="w-4 h-4" /> {elapsedMinutes}m
                </div>
              </div>

              <div className="flex-1 p-4 space-y-4 overflow-y-auto">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <span className={`font-bold text-lg font-mono ${isAmenity ? 'text-amber-400' : 'text-amber-500'}`}>{item.qty}</span>
                      <div>
                        <span className="text-zinc-200 text-lg font-light">{item.name}</span>
                        {item.modifiers && item.modifiers.length > 0 && (
                          <div className="text-rose-400 text-sm italic mt-1">{item.modifiers.join(', ')}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-zinc-800">
                <button 
                  onClick={() => onCompleteOrder(order.id)}
                  className="w-full py-3 bg-zinc-950 border border-zinc-800 hover:bg-emerald-900/20 hover:border-emerald-500/50 text-zinc-400 hover:text-emerald-400 rounded-lg transition font-medium flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" /> {isBar ? 'Serve Drinks' : 'Ready to Serve'}
                </button>
              </div>
            </div>
          );
        })}
        
        {activeOrders.length === 0 && (
           <div className="col-span-full h-96 flex flex-col items-center justify-center text-zinc-700 border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/20">
             {isBar ? <Martini className="w-16 h-16 mb-4 opacity-30 text-zinc-500" /> : <ChefHat className="w-16 h-16 mb-4 opacity-30 text-zinc-500" />}
             <p className="text-xl font-light text-zinc-500">All orders cleared.</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default KDS;
