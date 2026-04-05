import React, { useState, useEffect } from 'react';
import { MenuItem, OrderItem, PosOrder, Table } from '../../types';
import { MENU_ITEMS, CURRENT_PROPERTY } from '../../services/mockData';
import { Search, Plus, Minus, Trash2, Send, CreditCard, Sparkles, ChefHat, ArrowLeft, Wine, Coffee, Cake, UtensilsCrossed } from 'lucide-react';

interface OrderEntryProps {
  table: Table;
  existingOrder?: PosOrder;
  onClose: () => void;
  onSendToKitchen: (items: OrderItem[]) => void;
  isBar?: boolean;
}

const OrderEntry: React.FC<OrderEntryProps> = ({ table, existingOrder, onClose, onSendToKitchen, isBar = false }) => {
  const [activeCategory, setActiveCategory] = useState<'Starter' | 'Main' | 'Dessert' | 'Beverage'>('Main');
  const [currentItems, setCurrentItems] = useState<OrderItem[]>(existingOrder?.items || []);
  const [showUpsell, setShowUpsell] = useState<MenuItem | null>(null);

  const categories = [
    { id: 'Starter', icon: <UtensilsCrossed className="w-4 h-4"/> },
    { id: 'Main', icon: <ChefHat className="w-4 h-4"/> },
    { id: 'Dessert', icon: <Cake className="w-4 h-4"/> },
    { id: 'Beverage', icon: isBar ? <Wine className="w-4 h-4"/> : <Coffee className="w-4 h-4"/> }
  ];

  const subtotal = currentItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const tax = subtotal * CURRENT_PROPERTY.taxRate;
  const total = subtotal + tax;

  const handleAddItem = (item: MenuItem) => {
    const existing = currentItems.find(i => i.menuItemId === item.id);
    if (existing) {
      setCurrentItems(currentItems.map(i => i.menuItemId === item.id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setCurrentItems([...currentItems, { menuItemId: item.id, name: item.name, price: item.price, qty: 1 }]);
      
      if (item.category === 'Main' && Math.random() > 0.5) {
        const dessert = MENU_ITEMS.find(m => m.category === 'Dessert');
        if (dessert) setShowUpsell(dessert);
      }
    }
  };

  const handleRemoveItem = (itemId: string) => {
    const existing = currentItems.find(i => i.menuItemId === itemId);
    if (existing && existing.qty > 1) {
      setCurrentItems(currentItems.map(i => i.menuItemId === itemId ? { ...i, qty: i.qty - 1 } : i));
    } else {
      setCurrentItems(currentItems.filter(i => i.menuItemId !== itemId));
    }
  };

  return (
    <div className="flex h-full animate-fadeIn bg-zinc-950">
      {/* Menu Area */}
      <div className="flex-1 flex flex-col border-r border-zinc-800">
        <div className="h-16 flex items-center px-6 border-b border-zinc-800 gap-4">
             <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition text-zinc-400 hover:text-white">
                 <ArrowLeft className="w-5 h-5" />
             </button>
             <h2 className="text-lg font-light text-zinc-100">{isBar ? 'Bar Menu' : 'Dining Menu'}</h2>
             <div className="ml-auto relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                <input type="text" placeholder="Search item..." className="bg-zinc-900 border border-zinc-800 rounded-full py-2 pl-10 pr-4 text-sm w-64 text-zinc-300 focus:border-amber-500/50 focus:outline-none transition" />
             </div>
        </div>

        {/* Categories */}
        <div className="flex p-4 gap-3 overflow-x-auto border-b border-zinc-800 bg-zinc-950">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-xs uppercase tracking-wider font-bold transition whitespace-nowrap border ${
                activeCategory === cat.id 
                ? 'bg-amber-500 border-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]' 
                : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300'
              }`}
            >
              {cat.icon}
              {cat.id}
            </button>
          ))}
        </div>

        {/* Items Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {MENU_ITEMS.filter(m => m.category === activeCategory).map(item => (
            <div 
              key={item.id}
              onClick={() => handleAddItem(item)}
              className="bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 hover:bg-zinc-900/80 rounded-2xl p-5 cursor-pointer transition active:scale-95 flex flex-col justify-between group h-48 relative overflow-hidden"
            >
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-zinc-200 group-hover:text-amber-400 transition leading-tight text-lg">{item.name}</h4>
                </div>
                <div className="text-xs text-zinc-500 line-clamp-2">{item.allergens.length > 0 ? `Contains: ${item.allergens.join(', ')}` : 'Allergen Free'}</div>
              </div>
              
              <div className="relative z-10 flex justify-between items-end mt-4">
                  <div className="font-light text-xl text-zinc-100">{CURRENT_PROPERTY.currency} {item.price.toFixed(2)}</div>
                  {item.isHalal && (
                    <span className="text-[10px] font-bold bg-zinc-800 text-zinc-400 px-2 py-1 rounded border border-zinc-700">Halal</span>
                  )}
              </div>
              
              {/* Subtle background glow on hover */}
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-500"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="w-[400px] bg-zinc-900 border-l border-zinc-800 flex flex-col shadow-2xl relative z-10">
        <div className="p-6 border-b border-zinc-800 bg-zinc-900">
          <div className="flex justify-between items-center mb-1">
             <h2 className="text-xl font-light text-zinc-100">{isBar ? 'Tab' : 'Table'} <span className="font-bold text-amber-500">{table.number}</span></h2>
             <span className="text-xs px-2 py-1 bg-zinc-950 rounded text-zinc-500 border border-zinc-800 font-mono">#{existingOrder?.id.slice(-4) || 'New'}</span>
          </div>
        </div>

        {/* Order Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {currentItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-zinc-700 gap-4">
              <div className="p-6 bg-zinc-950 rounded-full border border-zinc-800">
                {isBar ? <Wine className="w-8 h-8 opacity-30" /> : <ChefHat className="w-8 h-8 opacity-30" />}
              </div>
              <p className="text-sm font-medium uppercase tracking-wider text-zinc-600">Ticket is empty</p>
            </div>
          ) : (
            currentItems.map(item => (
              <div key={item.menuItemId} className="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-800 hover:border-zinc-700 transition">
                <div className="flex-1">
                  <div className="text-sm font-medium text-zinc-200">{item.name}</div>
                  <div className="text-xs text-zinc-500">{CURRENT_PROPERTY.currency} {item.price.toFixed(2)}</div>
                </div>
                <div className="flex items-center gap-3 bg-zinc-900 rounded-lg p-1 border border-zinc-800">
                  <button onClick={() => handleRemoveItem(item.menuItemId)} className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition"><Minus className="w-3 h-3" /></button>
                  <span className="text-sm w-4 text-center font-mono font-bold text-amber-500">{item.qty}</span>
                  <button onClick={() => handleAddItem(MENU_ITEMS.find(m => m.id === item.menuItemId)!)} className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition"><Plus className="w-3 h-3" /></button>
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Upsell Popup */}
        {showUpsell && (
           <div className="mx-4 mb-4 p-4 bg-gradient-to-r from-amber-900/40 to-zinc-900 border border-amber-500/30 rounded-xl flex items-center gap-4 animate-slideUp shadow-xl">
             <div className="p-3 bg-amber-500/10 rounded-full text-amber-500 border border-amber-500/20">
               <Sparkles className="w-5 h-5" />
             </div>
             <div className="flex-1">
               <div className="text-[10px] text-amber-500 font-bold uppercase tracking-wider mb-0.5">Recommendation</div>
               <div className="text-sm text-zinc-200">Add <b>{showUpsell.name}</b>?</div>
             </div>
             <button 
               onClick={() => { handleAddItem(showUpsell); setShowUpsell(null); }}
               className="px-3 py-1.5 bg-amber-600 text-black text-xs font-bold rounded-lg hover:bg-amber-500 transition"
             >
               Add
             </button>
             <button onClick={() => setShowUpsell(null)} className="text-zinc-500 hover:text-white"><Trash2 className="w-4 h-4" /></button>
           </div>
        )}

        {/* Actions & Totals */}
        <div className="p-6 bg-zinc-900 border-t border-zinc-800 space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-zinc-500">
              <span>Subtotal</span>
              <span>{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>Tax</span>
              <span>{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-light text-zinc-100 pt-3 border-t border-zinc-800">
              <span>Total</span>
              <span>{CURRENT_PROPERTY.currency} {total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => onSendToKitchen(currentItems)}
              disabled={currentItems.length === 0}
              className="py-3.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-black rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-lg shadow-amber-900/20"
            >
              <Send className="w-4 h-4" /> {isBar ? 'Send to Bar' : 'Fire Order'}
            </button>
            <button className="py-3.5 bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 rounded-xl font-medium flex items-center justify-center gap-2 transition">
              <CreditCard className="w-4 h-4" /> Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderEntry;