
import React, { useState } from 'react';
import { SUPPLIERS, PURCHASE_ORDERS, RFQS, PROCUREMENT_REQUESTS, RECEIPTS, CURRENT_PROPERTY, INGREDIENTS, MASTER_INVENTORY } from '../../services/mockData';
import { Supplier, PurchaseOrder, RFQ, ProcurementRequest, Bid, Ingredient, LedgerEntry, MasterInventoryItem } from '../../types';
import { Truck, FileText, CheckCircle, AlertTriangle, Package, Search, Plus, Filter, ArrowRight, Brain, Gavel, ScanBarcode, Scale, AlertCircle, X, Save, Star, History, ShieldCheck, Mail, Calendar, BookOpen, Codepen, DollarSign, ExternalLink, Phone, Receipt, FileInput, ChevronRight, Printer, Download, Info } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { botEngine } from '../../services/systemBridge';
import InventoryItemModal from '../shared/InventoryItemModal';

interface ProcurementDashboardProps {
    onSyncLedger?: (entry: LedgerEntry) => void;
}

const ProcurementDashboard: React.FC<ProcurementDashboardProps> = ({ onSyncLedger }) => {
  const [activeTab, setActiveTab] = useState<'Overview' | 'Requests' | 'RFQs' | 'POs' | 'Receiving' | 'Suppliers' | 'Catalogue'>('Overview');
  const [selectedRfq, setSelectedRfq] = useState<RFQ | null>(null);
  
  // Data State
  const [suppliers, setSuppliers] = useState<Supplier[]>(SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(PURCHASE_ORDERS);
  const [requests, setRequests] = useState<ProcurementRequest[]>(PROCUREMENT_REQUESTS);
  
  // Modals
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [selectedCatalogueItem, setSelectedCatalogueItem] = useState<MasterInventoryItem | null>(null);
  
  // Supplier Detail View State
  const [supplierDetailTab, setSupplierDetailTab] = useState<'Overview' | 'Orders' | 'Catalog' | 'Financials'>('Overview');

  // Form State for Adding Supplier
  const [newSupplierForm, setNewSupplierForm] = useState<Partial<Supplier>>({
    name: '',
    category: 'Food',
    contactEmail: '',
    paymentTerms: 'Net 30',
    currency: 'BHD',
    complianceFlags: { halal: false, zatca: false, sustainable: false, isoCertified: false }
  });

  // Catalogue State
  const [catalogue, setCatalogue] = useState<Ingredient[]>(INGREDIENTS);
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItemForm, setNewItemForm] = useState<Partial<Ingredient>>({ name: '', unit: 'kg', costPerUnit: 0, isHalal: false, supplierId: suppliers[0]?.id });
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);

  // Receiving State
  const [receivingQtys, setReceivingQtys] = useState<{[key: string]: number}>({});

  // AI Item Code Generator
  const generateItemCode = () => {
    // Simulate AI Generation logic
    const country = "BH"; // Bahrain
    const type = "F"; // Food
    const compliance = newItemForm.isHalal ? "HAL" : "STD";
    const seq = Math.floor(Math.random() * 900) + 100;
    const code = `${country}-${type}-${compliance}-${seq}`;
    setGeneratedCode(code);
  };

  const handleSaveItem = () => {
      if (!newItemForm.name || !generatedCode) return;
      const newItem: Ingredient = {
          id: `ing_${Date.now()}`,
          itemCode: generatedCode,
          name: newItemForm.name || 'Unknown',
          unit: newItemForm.unit || 'kg',
          costPerUnit: newItemForm.costPerUnit || 0,
          supplierId: newItemForm.supplierId || suppliers[0].id,
          isHalal: newItemForm.isHalal || false,
          allergens: [],
          traceabilityLog: `Generated ${new Date().toLocaleDateString()}`
      };
      setCatalogue([...catalogue, newItem]);
      
      botEngine.logActivity('PROCUREMENT', 'Master_Item_Created', `Item: ${newItem.name} [${newItem.itemCode}]`, 'Manager.Procure');
      
      setShowAddItem(false);
      setNewItemForm({ name: '', unit: 'kg', costPerUnit: 0, isHalal: false, supplierId: suppliers[0].id });
      setGeneratedCode(null);
  };

  const handleSaveSupplier = () => {
    if (!newSupplierForm.name) return;
    
    const newSup: Supplier = {
        id: `sup_${Date.now()}`,
        name: newSupplierForm.name || 'Unknown',
        category: newSupplierForm.category as any || 'Food',
        rating: 4.0, // Default start rating
        paymentTerms: newSupplierForm.paymentTerms || 'Net 30',
        currency: newSupplierForm.currency || 'BHD',
        complianceFlags: newSupplierForm.complianceFlags || { halal: false, zatca: false, sustainable: false, isoCertified: false },
        contactEmail: newSupplierForm.contactEmail || 'contact@vendor.com',
        historicalPerformance: []
    };

    setSuppliers([...suppliers, newSup]);
    botEngine.logActivity('PROCUREMENT', 'Supplier_Added', `Vendor: ${newSup.name} | Category: ${newSup.category}`, 'Manager.Procure');
    
    setIsSupplierModalOpen(false);
    setNewSupplierForm({
        name: '', category: 'Food', contactEmail: '', paymentTerms: 'Net 30', currency: 'BHD', 
        complianceFlags: { halal: false, zatca: false, sustainable: false, isoCertified: false }
    });
  };

  const openAddSupplierModal = () => {
      setNewSupplierForm({
        name: '', category: 'Food', contactEmail: '', paymentTerms: 'Net 30', currency: 'BHD', 
        complianceFlags: { halal: false, zatca: false, sustainable: false, isoCertified: false }
      });
      setIsSupplierModalOpen(true);
  };

  const handleApproveRequest = (id: string) => {
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'Approved' } : r));
      botEngine.logActivity('PROCUREMENT', 'Request_Approved', `Req ID: ${id}`, 'Manager.Procure');
      // In a real app, this might trigger RFQ creation or Direct PO.
      alert(`Request ${id} Approved. Ready for RFQ.`);
  };

  const handleConfirmReceipt = () => {
      if (!selectedPO) return;
      
      // Update PO Status
      setPurchaseOrders(prev => prev.map(p => p.id === selectedPO.id ? { ...p, status: 'Received' } : p));
      
      // Sync to Finance Ledger if prop provided
      if (onSyncLedger) {
          const entry: LedgerEntry = {
              id: `le_${Date.now()}`,
              accountId: 'gl_04', // Accounts Payable (Credit) - simplified mapping
              amount: selectedPO.total,
              type: 'Credit',
              description: `PO #${selectedPO.id} Invoice Receipt`,
              date: Date.now(),
              complianceFlag: 'ZATCA'
          };
          onSyncLedger(entry);
          
          // Double entry for Inventory Asset
          const entryDebit: LedgerEntry = {
              id: `le_${Date.now()}_2`,
              accountId: 'gl_05', // Inventory Asset (Debit)
              amount: selectedPO.total,
              type: 'Debit',
              description: `Inventory Receipt PO #${selectedPO.id}`,
              date: Date.now()
          };
          onSyncLedger(entryDebit);
      }

      botEngine.logActivity('PROCUREMENT', 'PO_Received', `PO #${selectedPO.id} | Amount: ${selectedPO.total}`, 'Clerk.Receiving');

      setShowReceiveModal(false);
      setSelectedPO(null);
      alert("Items received. Inventory updated and Finance Ledger synced.");
  };

  const handleCatalogueItemClick = (ingredient: Ingredient) => {
      // Find the corresponding MasterInventoryItem
      // In a real app, IDs would match or be linked. For mock, we match by Code or Name
      const masterItem = MASTER_INVENTORY.find(m => m.sku === ingredient.itemCode || m.name === ingredient.name);
      
      if (masterItem) {
          setSelectedCatalogueItem(masterItem);
      } else {
          // If no master item exists (e.g. mock data mismatch), construct a temporary one for viewing
          const tempMasterItem: MasterInventoryItem = {
              id: ingredient.id,
              sku: ingredient.itemCode,
              name: ingredient.name,
              category: 'Food', // Default
              unit: ingredient.unit,
              costPerUnit: ingredient.costPerUnit,
              totalStock: 0,
              parLevel: 0,
              reorderPoint: 0,
              locations: []
          };
          setSelectedCatalogueItem(tempMasterItem);
      }
  };

  const renderOverview = () => (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard title="Active Spend" value={`${CURRENT_PROPERTY.currency} 4,250`} trend="+5%" icon={<Truck className="w-5 h-5" />} />
        <KPICard title="Savings (AI)" value={`${CURRENT_PROPERTY.currency} 840`} trend="12% vs Market" positive icon={<Brain className="w-5 h-5 text-violet-500" />} />
        <KPICard title="Vendor Perf." value="4.6/5.0" trend="Top Tier" positive icon={<CheckCircle className="w-5 h-5" />} />
        <KPICard title="Variances" value="3" trend="Action Needed" positive={false} inverse icon={<Scale className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Feed */}
        <div className="lg:col-span-2 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
           <h3 className="text-base font-medium text-zinc-100 mb-6">Live Procurement Activity</h3>
           <div className="space-y-4">
             {requests.map(req => (
               <div key={req.id} className="flex items-center justify-between p-4 bg-zinc-950/50 rounded-xl border border-zinc-800">
                 <div className="flex items-center gap-4">
                    <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg"><FileText className="w-5 h-5"/></div>
                    <div>
                      <div className="text-sm font-medium text-zinc-200 flex items-center gap-2">
                          New Request: {req.items[0].description}
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${req.status === 'Approved' ? 'bg-teal-500/10 text-teal-500' : 'bg-zinc-800 text-zinc-500'}`}>{req.status}</span>
                      </div>
                      <div className="text-xs text-zinc-500">{req.department} • {req.priority} Priority</div>
                    </div>
                 </div>
                 {req.status === 'Pending Approval' && (
                     <button onClick={() => handleApproveRequest(req.id)} className="px-3 py-1.5 text-xs bg-zinc-800 text-zinc-300 rounded hover:bg-zinc-700 transition">Review</button>
                 )}
               </div>
             ))}
             {RFQS.map(rfq => (
                <div key={rfq.id} className="flex items-center justify-between p-4 bg-zinc-950/50 rounded-xl border border-zinc-800">
                  <div className="flex items-center gap-4">
                     <div className="p-2 bg-violet-500/10 text-violet-500 rounded-lg"><Gavel className="w-5 h-5"/></div>
                     <div>
                       <div className="text-sm font-medium text-zinc-200">RFQ Closing Soon: {rfq.items[0].description}</div>
                       <div className="text-xs text-zinc-500">{rfq.bids.length} Bids Received • Deadline Today</div>
                     </div>
                  </div>
                  <button onClick={() => { setSelectedRfq(rfq); setActiveTab('RFQs'); }} className="px-3 py-1.5 text-xs bg-violet-600 text-white rounded hover:bg-violet-500 transition shadow-lg shadow-violet-900/20">Analyze</button>
                </div>
             ))}
           </div>
        </div>

        {/* AI Insight */}
        <div className="bg-gradient-to-b from-zinc-900 to-violet-950/20 border border-zinc-800 rounded-2xl p-6 flex flex-col relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full blur-[60px]"></div>
           <div className="flex items-center gap-2 mb-4 relative z-10">
              <Brain className="w-5 h-5 text-violet-500" />
              <h3 className="text-sm font-bold text-violet-400 uppercase tracking-wider">Singularity Intel</h3>
           </div>
           <p className="text-sm text-zinc-300 leading-relaxed relative z-10 mb-4">
             "Forecast indicates a <span className="text-white font-bold">15% price surge</span> in imported beef next month due to logistics constraints. Recommend generating a bulk PO for 'Gulf Meats' now to lock in current rates."
           </p>
           <button className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg transition relative z-10">
             Generate Bulk PO
           </button>
        </div>
      </div>
    </div>
  );

  const renderRequests = () => (
      <div className="animate-fadeIn">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-sm text-zinc-400">
                  <thead className="bg-zinc-950/50 text-zinc-500 uppercase text-[10px] font-bold">
                      <tr>
                          <th className="px-6 py-4">Request ID</th>
                          <th className="px-6 py-4">Department</th>
                          <th className="px-6 py-4">Item</th>
                          <th className="px-6 py-4">Qty</th>
                          <th className="px-6 py-4">Est. Cost</th>
                          <th className="px-6 py-4">Priority</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                      {requests.map(req => (
                          <tr key={req.id} className="hover:bg-zinc-900/30 transition">
                              <td className="px-6 py-4 font-mono text-xs">{req.id}</td>
                              <td className="px-6 py-4">{req.department}</td>
                              <td className="px-6 py-4 font-medium text-zinc-200">{req.items[0].description}</td>
                              <td className="px-6 py-4">{req.items[0].qty} {req.items[0].unit}</td>
                              <td className="px-6 py-4 font-mono">{req.items[0].estimatedCost}</td>
                              <td className="px-6 py-4">
                                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${req.priority === 'High' || req.priority === 'Emergency' ? 'bg-rose-500/10 text-rose-500' : 'bg-zinc-800 text-zinc-500'}`}>{req.priority}</span>
                              </td>
                              <td className="px-6 py-4">
                                  <span className={`text-[10px] font-bold uppercase ${req.status === 'Approved' ? 'text-teal-500' : 'text-amber-500'}`}>{req.status}</span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                  {req.status === 'Pending Approval' && (
                                      <button onClick={() => handleApproveRequest(req.id)} className="text-teal-500 hover:text-teal-400 font-medium text-xs">Approve</button>
                                  )}
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      </div>
  );

  const renderRFQs = () => (
      <div className="animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {RFQS.map(rfq => (
                  <div key={rfq.id} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 hover:border-zinc-700 transition">
                      <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                              <div className="p-2 bg-violet-500/10 text-violet-500 rounded-lg"><Gavel className="w-5 h-5"/></div>
                              <div>
                                  <h4 className="text-sm font-bold text-zinc-200">RFQ #{rfq.id.slice(-4)}</h4>
                                  <div className="text-xs text-zinc-500">Issued {new Date(rfq.dateIssued).toLocaleDateString()}</div>
                              </div>
                          </div>
                          <span className="text-[10px] font-bold bg-teal-500/10 text-teal-500 px-2 py-1 rounded border border-teal-500/20 uppercase">{rfq.status}</span>
                      </div>
                      
                      <div className="mb-4 bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                          <div className="text-xs text-zinc-500 mb-1 uppercase font-bold">Item Required</div>
                          <div className="text-sm text-zinc-200 font-medium">{rfq.items[0].qty} {rfq.items[0].unit} x {rfq.items[0].description}</div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-zinc-500 mb-6">
                          <span>{rfq.invitedSuppliers.length} Suppliers Invited</span>
                          <span>Deadline: {new Date(rfq.deadline).toLocaleDateString()}</span>
                      </div>

                      <button className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-bold transition">Manage Bids</button>
                  </div>
              ))}
          </div>
      </div>
  );

  const renderPOs = () => (
      <div className="animate-fadeIn">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-sm text-zinc-400">
                  <thead className="bg-zinc-950/50 text-zinc-500 uppercase text-[10px] font-bold">
                      <tr>
                          <th className="px-6 py-4">PO Number</th>
                          <th className="px-6 py-4">Supplier</th>
                          <th className="px-6 py-4">Total</th>
                          <th className="px-6 py-4">Issued</th>
                          <th className="px-6 py-4">Delivery</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                      {purchaseOrders.map(po => {
                          const sup = suppliers.find(s => s.id === po.supplierId);
                          return (
                              <tr key={po.id} className="hover:bg-zinc-900/30 transition">
                                  <td className="px-6 py-4 font-mono text-violet-400 font-medium">{po.id.toUpperCase()}</td>
                                  <td className="px-6 py-4 text-zinc-200">{sup?.name}</td>
                                  <td className="px-6 py-4 font-mono">{po.currency} {po.total.toLocaleString()}</td>
                                  <td className="px-6 py-4 text-xs">{new Date(po.dateIssued).toLocaleDateString()}</td>
                                  <td className="px-6 py-4 text-xs">{new Date(po.expectedDelivery).toLocaleDateString()}</td>
                                  <td className="px-6 py-4">
                                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${po.status === 'Received' ? 'bg-teal-500/10 text-teal-500' : 'bg-amber-500/10 text-amber-500'}`}>{po.status}</span>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                      <button onClick={() => setSelectedPO(po)} className="text-zinc-400 hover:text-white transition"><ExternalLink className="w-4 h-4" /></button>
                                  </td>
                              </tr>
                          );
                      })}
                  </tbody>
              </table>
          </div>
      </div>
  );

  const renderReceiving = () => (
      <div className="animate-fadeIn space-y-6">
          <h3 className="text-zinc-400 text-sm uppercase tracking-wider font-bold">Pending Deliveries</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {purchaseOrders.filter(p => p.status === 'Sent' || p.status === 'Partially Received').map(po => {
                  const sup = suppliers.find(s => s.id === po.supplierId);
                  return (
                      <div key={po.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-600 transition group relative overflow-hidden">
                          {/* Stripe */}
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500"></div>
                          
                          <div className="flex justify-between items-start mb-4 pl-3">
                              <div>
                                  <div className="text-lg font-bold text-zinc-200">{sup?.name}</div>
                                  <div className="text-xs text-zinc-500 font-mono">PO: {po.id.toUpperCase()}</div>
                              </div>
                              <div className="text-right">
                                  <div className="text-sm font-mono text-zinc-300">{po.items.length} Line Items</div>
                                  <div className="text-xs text-amber-500">Exp: {new Date(po.expectedDelivery).toLocaleDateString()}</div>
                              </div>
                          </div>

                          <div className="pl-3 mb-4 space-y-1">
                              {po.items.map((item, idx) => (
                                  <div key={idx} className="flex justify-between text-xs">
                                      <span className="text-zinc-400">{item.description}</span>
                                      <span className="text-zinc-200 font-mono">{item.qty} {item.unit}</span>
                                  </div>
                              ))}
                          </div>

                          <div className="pl-3 pt-3 border-t border-zinc-800">
                              <button 
                                  onClick={() => { setSelectedPO(po); setShowReceiveModal(true); }}
                                  className="w-full py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-sm font-bold transition shadow-lg shadow-teal-900/20"
                              >
                                  Receive Items
                              </button>
                          </div>
                      </div>
                  );
              })}
              {purchaseOrders.filter(p => p.status === 'Sent').length === 0 && (
                  <div className="col-span-full p-12 text-center border-2 border-dashed border-zinc-800 rounded-xl text-zinc-600">
                      No pending deliveries.
                  </div>
              )}
          </div>
      </div>
  );

  const renderCatalogue = () => (
    <div className="space-y-6 animate-fadeIn h-full flex flex-col">
       <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-light text-zinc-100 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-500" /> Master Catalogue
            </h3>
            <p className="text-xs text-zinc-500 mt-1">Item Code Generation & Compliance Tracking</p>
          </div>
          <button 
             onClick={() => setShowAddItem(true)}
             className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-500 transition shadow-lg shadow-violet-900/20 flex items-center gap-2"
          >
             <Plus className="w-4 h-4" /> New Item
          </button>
       </div>

       {showAddItem && (
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 mb-6">
             <div className="flex justify-between items-start mb-4">
                <h4 className="text-sm font-bold text-zinc-200">Onboard New Ingredient</h4>
                <button onClick={() => { setShowAddItem(false); setGeneratedCode(null); }} className="text-zinc-500 hover:text-white"><X className="w-4 h-4" /></button>
             </div>
             
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                   <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Item Name</label>
                   <input 
                      type="text" 
                      className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-zinc-200 text-sm focus:border-violet-500 outline-none"
                      value={newItemForm.name}
                      onChange={e => setNewItemForm({...newItemForm, name: e.target.value})}
                   />
                </div>
                 <div>
                   <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Unit</label>
                   <select 
                      className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-zinc-200 text-sm focus:border-violet-500 outline-none"
                      value={newItemForm.unit}
                      onChange={e => setNewItemForm({...newItemForm, unit: e.target.value})}
                   >
                     <option value="kg">kg</option>
                     <option value="g">g</option>
                     <option value="l">L</option>
                     <option value="pcs">pcs</option>
                     <option value="pack">pack</option>
                   </select>
                </div>
                 <div>
                   <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Supplier</label>
                   <select 
                      className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-zinc-200 text-sm focus:border-violet-500 outline-none"
                      value={newItemForm.supplierId}
                      onChange={e => setNewItemForm({...newItemForm, supplierId: e.target.value})}
                   >
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                   </select>
                </div>
                <div className="flex items-center pt-5">
                   <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={newItemForm.isHalal}
                        onChange={e => setNewItemForm({...newItemForm, isHalal: e.target.checked})}
                        className="rounded bg-zinc-900 border-zinc-700 text-violet-500 focus:ring-violet-500"
                      />
                      <span className="text-sm text-zinc-300">Halal Certified</span>
                   </label>
                </div>
             </div>

             <div className="flex items-end gap-4 border-t border-zinc-800 pt-4">
                <div className="flex-1">
                   <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">System Item Code</label>
                   <div className="flex items-center gap-2">
                      <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-zinc-400 font-mono text-sm h-10 flex items-center">
                         {generatedCode || 'Waiting for generation...'}
                      </div>
                      <button 
                         onClick={generateItemCode}
                         className="px-4 h-10 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-bold transition flex items-center gap-2"
                      >
                         <Brain className="w-3 h-3 text-violet-400" /> AI Generate
                      </button>
                   </div>
                </div>
                <button 
                   onClick={handleSaveItem}
                   disabled={!generatedCode}
                   className="h-10 px-6 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded font-bold text-sm transition"
                >
                   Save to Master
                </button>
             </div>
          </div>
       )}

       <div className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-zinc-800 flex items-center gap-4">
             <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                <input type="text" placeholder="Search code, name, supplier..." className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 pl-10 pr-4 text-sm text-zinc-300 focus:border-violet-500/50 outline-none" />
             </div>
             <button className="p-2 text-zinc-500 hover:text-white bg-zinc-950 border border-zinc-800 rounded-lg"><Filter className="w-4 h-4" /></button>
          </div>
          
          <div className="overflow-y-auto flex-1 p-2">
             <table className="w-full text-left text-sm text-zinc-400">
                <thead className="bg-zinc-950/50 text-zinc-500 uppercase text-[10px] font-bold">
                   <tr>
                      <th className="px-4 py-3">Item Code</th>
                      <th className="px-4 py-3">Ingredient</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Supplier</th>
                      <th className="px-4 py-3 text-center">Halal</th>
                      <th className="px-4 py-3 text-center">Traceability</th>
                      <th className="px-4 py-3 text-right">Details</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                   {catalogue.map((item, idx) => (
                      <tr 
                        key={idx} 
                        className="hover:bg-zinc-900/30 transition cursor-pointer"
                        onClick={() => handleCatalogueItemClick(item)}
                      >
                         <td className="px-4 py-3 font-mono text-violet-400">{item.itemCode || 'PENDING'}</td>
                         <td className="px-4 py-3 text-zinc-200 font-medium">{item.name}</td>
                         <td className="px-4 py-3">Food</td>
                         <td className="px-4 py-3">{suppliers.find(s => s.id === item.supplierId)?.name}</td>
                         <td className="px-4 py-3 text-center">
                            {item.isHalal ? <CheckCircle className="w-4 h-4 text-teal-500 mx-auto" /> : <span className="text-zinc-600">-</span>}
                         </td>
                         <td className="px-4 py-3 text-center">
                            <span className="text-[10px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 border border-zinc-700">
                               {item.traceabilityLog ? 'Active' : 'No Log'}
                            </span>
                         </td>
                         <td className="px-4 py-3 text-right">
                             <button className="text-zinc-500 hover:text-white">
                                 <Info className="w-4 h-4" />
                             </button>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>

       {/* Inventory Profile Modal */}
       {selectedCatalogueItem && (
           <InventoryItemModal 
               item={selectedCatalogueItem} 
               onClose={() => setSelectedCatalogueItem(null)} 
           />
       )}
    </div>
  );

  const renderSuppliers = () => (
    <div className="h-full flex flex-col animate-fadeIn">
       <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-light text-zinc-100 flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-500" /> Supplier Directory
            </h3>
            <p className="text-xs text-zinc-500 mt-1">Manage vendors and compliance certifications</p>
          </div>
          <button 
             onClick={openAddSupplierModal}
             className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-500 transition shadow-lg shadow-violet-900/20 flex items-center gap-2"
          >
             <Plus className="w-4 h-4" /> Add Vendor
          </button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto pb-6">
          {suppliers.map(sup => (
             <div 
                key={sup.id} 
                onClick={() => setSelectedSupplier(sup)}
                className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition group relative overflow-hidden cursor-pointer"
             >
                <div className="flex justify-between items-start mb-4">
                   <div>
                      <h4 className="text-lg font-bold text-zinc-200 group-hover:text-violet-400 transition">{sup.name}</h4>
                      <span className="text-[10px] uppercase bg-zinc-950 px-2 py-0.5 rounded text-zinc-500 border border-zinc-800 tracking-wider">{sup.category}</span>
                   </div>
                   <div className="flex items-center gap-1 bg-zinc-950 px-2 py-1 rounded-lg border border-zinc-800">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      <span className="text-xs font-mono text-zinc-300">{sup.rating.toFixed(1)}</span>
                   </div>
                </div>

                <div className="space-y-3 mb-4">
                   <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <Mail className="w-4 h-4 opacity-50" /> {sup.contactEmail || 'No email'}
                   </div>
                   <div className="flex items-center gap-2 text-sm text-zinc-400">
                      <Scale className="w-4 h-4 opacity-50" /> {sup.paymentTerms} • {sup.currency}
                   </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-auto pt-4 border-t border-zinc-800/50">
                   {sup.complianceFlags.halal && <span className="text-[9px] font-bold text-teal-500 bg-teal-500/10 px-2 py-1 rounded border border-teal-500/20">HALAL</span>}
                   {sup.complianceFlags.zatca && <span className="text-[9px] font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">ZATCA</span>}
                   {sup.complianceFlags.isoCertified && <span className="text-[9px] font-bold text-indigo-500 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">ISO</span>}
                </div>
             </div>
          ))}
       </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'Requests': return renderRequests();
      case 'RFQs': return renderRFQs();
      case 'POs': return renderPOs();
      case 'Receiving': return renderReceiving();
      case 'Suppliers': return renderSuppliers();
      case 'Catalogue': return renderCatalogue();
      default: return renderOverview();
    }
  };

  return (
    <div className="h-full flex flex-col animate-fadeIn bg-zinc-950">
       <div className="h-16 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur flex items-center justify-between px-6 z-10">
          <h2 className="text-xl font-light text-zinc-100 flex items-center gap-2">
             Procurement
          </h2>
          <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
             {['Overview', 'Requests', 'RFQs', 'POs', 'Receiving', 'Suppliers', 'Catalogue'].map(tab => (
                <button 
                   key={tab}
                   onClick={() => setActiveTab(tab as any)}
                   className={`px-4 py-1.5 rounded-md text-xs font-medium transition ${activeTab === tab ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                   {tab}
                </button>
             ))}
          </div>
       </div>

       <div className="flex-1 overflow-y-auto p-6">
          {renderContent()}
       </div>

       {/* Add Supplier Modal */}
       {isSupplierModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn" onClick={() => setIsSupplierModalOpen(false)}>
             {/* Modal Content - reusing similar structure from other modals if needed or simple form */}
             <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-light text-zinc-100 mb-4">Add New Supplier</h3>
                <div className="space-y-4">
                   <input 
                      className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 text-sm outline-none" 
                      placeholder="Supplier Name"
                      value={newSupplierForm.name}
                      onChange={e => setNewSupplierForm({...newSupplierForm, name: e.target.value})}
                   />
                   <select 
                      className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 text-sm outline-none"
                      value={newSupplierForm.category}
                      onChange={e => setNewSupplierForm({...newSupplierForm, category: e.target.value as any})}
                   >
                      <option>Food</option>
                      <option>Beverage</option>
                      <option>Operating Supplies</option>
                      <option>Services</option>
                   </select>
                   <input 
                      className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 text-sm outline-none" 
                      placeholder="Email"
                      value={newSupplierForm.contactEmail}
                      onChange={e => setNewSupplierForm({...newSupplierForm, contactEmail: e.target.value})}
                   />
                   <button onClick={handleSaveSupplier} className="w-full py-2 bg-violet-600 text-white rounded font-bold text-sm">Save Supplier</button>
                </div>
             </div>
          </div>
       )}

       {/* Receive Modal */}
       {showReceiveModal && selectedPO && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn" onClick={() => setShowReceiveModal(false)}>
             <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-light text-zinc-100 mb-4">Receive PO #{selectedPO.id.toUpperCase()}</h3>
                <p className="text-sm text-zinc-400 mb-6">Confirm receipt of all items. This will update inventory levels and post to the General Ledger.</p>
                <div className="flex gap-3">
                   <button onClick={() => setShowReceiveModal(false)} className="flex-1 py-3 bg-zinc-800 text-zinc-300 rounded-lg">Cancel</button>
                   <button onClick={handleConfirmReceipt} className="flex-1 py-3 bg-teal-600 text-white rounded-lg font-bold">Confirm Receipt</button>
                </div>
             </div>
           </div>
       )}
    </div>
  );
};

const KPICard = ({ title, value, trend, icon, positive = true, inverse = false }: any) => (
  <div className="bg-zinc-900/50 backdrop-blur border border-zinc-800 rounded-xl p-5 relative overflow-hidden group hover:border-zinc-700 transition">
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition">{icon}</div>
    <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider mb-2">{title}</div>
    <div className="text-2xl font-light text-zinc-100 mb-1">{value}</div>
    <div className={`text-xs font-bold inline-block px-2 py-0.5 rounded ${
      (positive && !inverse) || (!positive && inverse) ? 'bg-teal-500/10 text-teal-500' : 'bg-rose-500/10 text-rose-500'
    }`}>
      {trend}
    </div>
  </div>
);

export default ProcurementDashboard;
