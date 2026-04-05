
// ... (Existing imports)
import { Property, Room, User, RoleType, LoyaltyTier, RoomStatus, RoomType, Reservation, ReservationStatus, Folio, Outlet, MenuItem, Table, PosOrder, GLAccount, Supplier, PurchaseOrder, Recipe, EmployeeProfile, Shift, PayrollRun, ProcurementRequest, RFQ, Receipt, Bid, Ingredient, RecipeDraft, CommsMessage, Task, Incident, LedgerEntry, Suggestion, MasterInventoryItem, Candidate, TrainingModule, YieldRule, BanquetEvent, Asset, Visitor, MaintenanceTask } from '../types';

// ... (Keep existing constants and helper functions)
const NAMES_FIRST = ['Ahmed', 'Sarah', 'John', 'Maria', 'Ali', 'Fatima', 'Wei', 'James', 'Noor', 'Yusuf', 'Elena', 'Marco', 'Priya', 'Rahul', 'Takashi', 'Hana', 'Carlos', 'Sofia', 'David', 'Emma', 'Mohamed', 'Zainab', 'Omar', 'Layla', 'Tariq', 'Aisha', 'Chen', 'Liu', 'Michael', 'Linda'];
const NAMES_LAST = ['Al-Khalifa', 'Smith', 'Santos', 'Chen', 'Al-Sayed', 'Khan', 'Suzuki', 'Rossi', 'Silva', 'Jones', 'Williams', 'Brown', 'Hassan', 'Abdullah', 'Joshi', 'Tanaka', 'Garcia', 'Martinez', 'Popov', 'Ivanov', 'Kim', 'Lee', 'Singh', 'Patel', 'Nakamura', 'Kobayashi', 'Andersson', 'Nielsen', 'Murphy', 'O\'Connor'];

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number) => parseFloat((Math.random() * (max - min) + min).toFixed(2));

// ... (Keep CURRENT_PROPERTY, OUTLETS, MENU_ITEMS)
export const CURRENT_PROPERTY: Property = {
  id: 'prop_manama_01',
  name: 'Singularity Grand Manama',
  location: 'Manama, Bahrain',
  currency: 'BHD',
  taxRate: 0.10,
  timezone: 'Asia/Bahrain'
};

export const OUTLETS: Outlet[] = [
  { id: 'out_rooftop', name: 'Singularity Rooftop', type: 'Restaurant', seatingCapacity: 120 },
  { id: 'out_pearl', name: 'The Pearl', type: 'Restaurant', seatingCapacity: 80 },
  { id: 'out_spice', name: 'Spice Route', type: 'Restaurant', seatingCapacity: 90 },
  { id: 'out_nippon', name: 'Nippon Zen', type: 'Restaurant', seatingCapacity: 60 },
  { id: 'out_tuscany', name: 'Tuscany Table', type: 'Restaurant', seatingCapacity: 100 },
  { id: 'out_pool', name: 'Oasis Pool Bar', type: 'Bar', seatingCapacity: 50 },
  { id: 'out_nebula', name: 'Nebula Lounge', type: 'Bar', seatingCapacity: 80 },
  { id: 'out_vault', name: 'The Vault', type: 'Bar', seatingCapacity: 40 },
  { id: 'out_jazz', name: 'High Note Jazz', type: 'Bar', seatingCapacity: 60 },
  { id: 'out_club', name: 'Eclipse Club', type: 'Bar', seatingCapacity: 200 },
  { id: 'out_ird', name: 'In-Room Dining', type: 'RoomService', seatingCapacity: 0 }
];

const generateMenus = (): MenuItem[] => {
  const items: MenuItem[] = [];
  items.push(
    { id: 'mi_rt_01', outletId: 'out_rooftop', name: 'Wagyu Burger', price: 18.00, category: 'Main', isHalal: true, isVegan: false, allergens: ['Gluten', 'Dairy'] },
    { id: 'mi_rt_02', outletId: 'out_rooftop', name: 'Lobster Thermidor', price: 32.00, category: 'Main', isHalal: true, isVegan: false, allergens: ['Shellfish', 'Dairy'] },
    { id: 'mi_rt_03', outletId: 'out_rooftop', name: 'Caesar Salad', price: 8.00, category: 'Starter', isHalal: true, isVegan: false, allergens: ['Egg', 'Dairy'] }
  );
  items.push(
    { id: 'mi_pl_01', outletId: 'out_pearl', name: 'Hamour Machboos', price: 14.00, category: 'Main', isHalal: true, isVegan: false, allergens: ['Fish'] },
    { id: 'mi_pl_02', outletId: 'out_pearl', name: 'Grilled Jumbo Prawns', price: 22.00, category: 'Main', isHalal: true, isVegan: false, allergens: ['Shellfish'] },
    { id: 'mi_pl_03', outletId: 'out_pearl', name: 'Mezze Platter', price: 9.00, category: 'Starter', isHalal: true, isVegan: true, allergens: ['Sesame'] }
  );
  items.push(
    { id: 'mi_sr_01', outletId: 'out_spice', name: 'Butter Chicken', price: 12.00, category: 'Main', isHalal: true, isVegan: false, allergens: ['Dairy', 'Nuts'] },
    { id: 'mi_sr_02', outletId: 'out_spice', name: 'Lamb Biryani', price: 15.00, category: 'Main', isHalal: true, isVegan: false, allergens: [] },
    { id: 'mi_sr_03', outletId: 'out_spice', name: 'Dal Makhani', price: 8.00, category: 'Main', isHalal: true, isVegan: true, allergens: [] }
  );
  items.push(
    { id: 'mi_nz_01', outletId: 'out_nippon', name: 'Omakase Sushi Set', price: 45.00, category: 'Main', isHalal: true, isVegan: false, allergens: ['Fish', 'Soy'] },
    { id: 'mi_nz_02', outletId: 'out_nippon', name: 'Wagyu Beef Tataki', price: 28.00, category: 'Starter', isHalal: true, isVegan: false, allergens: ['Soy'] },
    { id: 'mi_nz_03', outletId: 'out_nippon', name: 'Miso Black Cod', price: 30.00, category: 'Main', isHalal: true, isVegan: false, allergens: ['Fish', 'Soy'] }
  );
  items.push(
    { id: 'mi_tt_01', outletId: 'out_tuscany', name: 'Truffle Risotto', price: 19.00, category: 'Main', isHalal: true, isVegan: true, allergens: ['Dairy'] },
    { id: 'mi_tt_02', outletId: 'out_tuscany', name: 'Osso Buco', price: 24.00, category: 'Main', isHalal: true, isVegan: false, allergens: [] },
    { id: 'mi_tt_03', outletId: 'out_tuscany', name: 'Tiramisu', price: 9.00, category: 'Dessert', isHalal: true, isVegan: false, allergens: ['Dairy', 'Egg'] }
  );
  items.push(
    { id: 'mi_bar_01', outletId: 'out_nebula', name: 'Signature Nebula Cocktail', price: 12.00, category: 'Beverage', isHalal: false, isVegan: true, allergens: [] },
    { id: 'mi_ird_01', outletId: 'out_ird', name: 'Club Sandwich', price: 10.00, category: 'Main', isHalal: true, isVegan: false, allergens: ['Gluten', 'Egg'] }
  );
  items.push(
    { id: 'am_01', outletId: 'out_ird', name: 'Welcome Fruit Platter', price: 0.00, category: 'Starter', isHalal: true, isVegan: true, allergens: [], image: '' },
    { id: 'am_02', outletId: 'out_ird', name: 'VIP Macarons', price: 0.00, category: 'Dessert', isHalal: true, isVegan: false, allergens: ['Nuts'], image: '' },
    { id: 'am_03', outletId: 'out_ird', name: 'Royal Dates & Coffee', price: 0.00, category: 'Dessert', isHalal: true, isVegan: true, allergens: [], image: '' }
  );
  return items;
}
export const MENU_ITEMS = generateMenus();

export const ROOM_TYPES: RoomType[] = [
  { id: 'rt_std', name: 'Standard City View', description: 'Elegant room with city views.', baseRate: 120, maxOccupancy: 2, amenities: ['City View', 'Queen Bed', 'Shower'], image: 'https://picsum.photos/400/300?random=1' },
  { id: 'rt_deluxe', name: 'Deluxe Sea View', description: 'Panoramic views of the Arabian Gulf.', baseRate: 180, maxOccupancy: 2, amenities: ['Sea View', 'King Bed', 'Rain Shower', 'Smart Controls'], image: 'https://picsum.photos/400/300?random=2' },
  { id: 'rt_suite', name: 'Royal Suite', description: 'Expansive suite with separate living area.', baseRate: 450, maxOccupancy: 3, amenities: ['Butler Service', 'Lounge', 'Jacuzzi', 'Balcony'], image: 'https://picsum.photos/400/300?random=3' },
  { id: 'rt_penthouse', name: 'Singularity Penthouse', description: 'Top floor luxury with private pool.', baseRate: 1200, maxOccupancy: 4, amenities: ['Private Pool', 'Cinema', 'Private Chef', 'Helipad'], image: 'https://picsum.photos/400/300?random=4' }
];

const generateRooms = (): Room[] => {
  const rooms: Room[] = [];
  for (let floor = 1; floor <= 10; floor++) {
    for (let r = 1; r <= 50; r++) {
      const roomNum = `${floor}${r.toString().padStart(2, '0')}`;
      let typeId = 'rt_std';
      if (floor <= 5) { if (r > 20) typeId = 'rt_deluxe'; } else if (floor <= 9) { typeId = r <= 30 ? 'rt_deluxe' : 'rt_suite'; } else { typeId = r <= 40 ? 'rt_suite' : 'rt_penthouse'; }
      const rand = Math.random();
      let status = RoomStatus.CLEAN_READY;
      if (rand < 0.65) status = RoomStatus.OCCUPIED;
      else if (rand < 0.75) status = RoomStatus.DIRTY_DEPARTURE;
      else if (rand < 0.85) status = RoomStatus.DIRTY_STAYOVER;
      else if (rand < 0.90) status = RoomStatus.MINIBAR_PENDING;
      else if (rand < 0.95) status = RoomStatus.MAINTENANCE;
      rooms.push({ id: roomNum, typeId, number: roomNum, status, iotStatus: { temp: randomInt(19, 24), lights: status === RoomStatus.OCCUPIED ? randomInt(20, 100) : 0, doorLocked: status !== RoomStatus.MAINTENANCE, carbonFootprint: randomInt(2, 10), humidity: randomInt(40, 60) } });
    }
  }
  return rooms;
};
export const ROOMS = generateRooms();

// ... (Keep generateGuestsAndReservations, GUESTS, RESERVATIONS)
const generateGuestsAndReservations = () => {
  const guests: User[] = [];
  const reservations: Reservation[] = [];
  const occupiedRooms = ROOMS.filter(r => r.status === RoomStatus.OCCUPIED || r.status === RoomStatus.DIRTY_DEPARTURE || r.status === RoomStatus.DIRTY_STAYOVER);
  const vipGuest = { principal: 'guest_001', role: RoleType.GUEST, fullName: 'Ali Al-Khalifa', hotelId: 'prop_manama_01', loyaltyTier: LoyaltyTier.DIAMOND, preferences: { temperature: 21, halal: true, lighting: 'Dim', language: 'Arabic', dietary: ['Gluten Free'] }, valenceHistory: [{ timestamp: Date.now(), score: 9.0 }] };
  guests.push(vipGuest);
  occupiedRooms.forEach((room, idx) => {
    const isVip = room.id === '1050';
    const guestId = isVip ? 'guest_001' : `guest_${room.id}_${Date.now()}`;
    if (!isVip) {
      guests.push({ principal: guestId, role: RoleType.GUEST, fullName: `${pick(NAMES_FIRST)} ${pick(NAMES_LAST)}`, hotelId: 'prop_manama_01', loyaltyTier: pick(Object.values(LoyaltyTier)), preferences: { temperature: randomInt(18, 25), halal: Math.random() > 0.5, lighting: pick(['Dim', 'Bright', 'Warm']), language: pick(['English', 'Arabic', 'French', 'Chinese']) }, valenceHistory: [] });
    }
    room.currentGuestId = guestId;
    const resId = `res_${room.id}`;
    room.assignedReservationId = resId;
    const type = ROOM_TYPES.find(t => t.id === room.typeId)!;
    reservations.push({ id: resId, guestId: guestId, propertyId: 'prop_manama_01', roomId: room.id, roomTypeId: room.typeId, checkIn: '2026-01-20', checkOut: '2026-01-25', adults: randomInt(1, type.maxOccupancy), children: randomInt(0, 2), status: room.status === RoomStatus.OCCUPIED ? ReservationStatus.CHECKED_IN : ReservationStatus.CHECKED_OUT, folioId: `fol_${room.id}`, rateApplied: type.baseRate * (isVip ? 0.8 : 1), noShowProbability: 0, paymentMethod: pick(['Visa', 'Mastercard', 'Amex', 'Cash']), accompanyingGuests: [] });
  });
  return { guests, reservations };
};
const { guests: G_GEN, reservations: R_GEN } = generateGuestsAndReservations();
export const GUESTS = G_GEN;
export const RESERVATIONS = R_GEN;
export const MOCK_GUEST = GUESTS[0];

// ... (Keep EMPLOYEES, SHIFTS, PAYROLL_HISTORY)
const generateAssociates = (): EmployeeProfile[] => {
  const employees: EmployeeProfile[] = [];
  const addEmp = (role: string, count: number, baseWage: number) => {
    for (let i = 0; i < count; i++) {
      const id = `emp_${employees.length + 1}`;
      employees.push({ principal: id, fullName: `${pick(NAMES_FIRST)} ${pick(NAMES_LAST)}`, role: role, nationality: pick(['Bahraini', 'Indian', 'Filipino', 'British', 'French', 'Egyptian']), hourlyRate: baseWage + randomFloat(0, 5), overtimeRate: 1.5, skills: [{ name: 'Core', score: randomInt(70, 100) }], performanceScore: randomInt(75, 100), aiPerformanceScore: randomInt(75, 100), status: 'Active' });
    }
  };
  addEmp('General Manager', 1, 50);
  addEmp('Director.Operations', 1, 40);
  addEmp('Director.Finance', 1, 40);
  addEmp('Director.HR', 1, 40);
  addEmp('Director.Engineering', 1, 40);
  addEmp('Director.Sales', 1, 40);
  addEmp('Board.Member', 10, 0);
  addEmp('Manager.FrontOffice', 1, 20);
  addEmp('Manager.Housekeeping', 1, 20);
  addEmp('Executive.Chef', 1, 35);
  addEmp('Manager.Restaurant.Rooftop', 1, 15);
  addEmp('Manager.Restaurant.Pearl', 1, 15);
  addEmp('Manager.Restaurant.Spice', 1, 15);
  addEmp('Manager.Restaurant.Nippon', 1, 15);
  addEmp('Manager.Restaurant.Tuscany', 1, 15);
  addEmp('Manager.Bar.Nebula', 1, 15);
  addEmp('Manager.Security', 1, 15);
  addEmp('Manager.IT', 1, 15);
  addEmp('Manager.Procurement', 1, 15);
  addEmp('Manager.Duty', 3, 12);
  addEmp('Supervisor.HK', 10, 8);
  addEmp('Supervisor.F&B', 15, 8);
  addEmp('Supervisor.FO', 5, 9);
  addEmp('Supervisor.Eng', 5, 10);
  addEmp('Sous.Chef', 15, 18);
  addEmp('Staff.Housekeeping.Attendant', 120, 3.5);
  addEmp('Staff.F&B.Waiter', 80, 4);
  addEmp('Staff.F&B.Bartender', 30, 5);
  addEmp('Staff.Kitchen.Cook', 60, 5);
  addEmp('Staff.Kitchen.Steward', 30, 3);
  addEmp('Staff.FrontOffice.Agent', 20, 5);
  addEmp('Staff.Concierge', 15, 4.5);
  addEmp('Staff.Bellhop', 15, 3);
  addEmp('Staff.Security', 20, 4);
  addEmp('Staff.Engineering.Tech', 14, 6);
  return employees;
};
export const EMPLOYEES = generateAssociates();
export const MOCK_STAFF = EMPLOYEES.find(e => e.role === 'Director.Operations')!;
export const MOCK_STAFF_HK = EMPLOYEES.find(e => e.role.includes('Housekeeping'))!;

export const FOLIOS: Folio[] = RESERVATIONS.map(res => ({ id: res.folioId, reservationId: res.id, charges: [{ id: `chg_${res.id}_1`, category: 'Room Charge', description: 'Nightly Rate', amount: res.rateApplied, timestamp: Date.now() - 86400000 }], balance: res.rateApplied + randomInt(0, 200), status: 'Open' }));
export const TABLES: Table[] = [];
OUTLETS.forEach(outlet => {
  if (outlet.type !== 'RoomService') {
    for (let i = 1; i <= 15; i++) {
      TABLES.push({ id: `tbl_${outlet.id}_${i}`, number: `${outlet.name.substring(0,2).toUpperCase()}-${i}`, seats: randomInt(2, 6), status: pick(['Available', 'Available', 'Occupied', 'Reserved']), currentOrderId: undefined });
    }
  }
});
export const POS_ORDERS: PosOrder[] = [];
TABLES.filter(t => t.status === 'Occupied').forEach(t => {
  const outlet = OUTLETS.find(o => t.id.includes(o.id));
  const menu = MENU_ITEMS.filter(m => m.outletId === outlet?.id);
  if (menu.length > 0) {
    const orderId = `po_${t.id}_${Date.now()}`;
    t.currentOrderId = orderId;
    POS_ORDERS.push({ id: orderId, outletId: outlet!.id, tableId: t.id, items: [{ menuItemId: menu[0].id, name: menu[0].name, qty: randomInt(1,2), price: menu[0].price }, { menuItemId: menu[1]?.id || menu[0].id, name: menu[1]?.name || menu[0].name, qty: 1, price: menu[1]?.price || menu[0].price }], status: pick(['Sent', 'Served']), total: 50, timestamp: Date.now() - randomInt(100000, 3600000), tips: randomInt(0, 10) });
  }
});
export const SHIFTS: Shift[] = EMPLOYEES.slice(0, 300).map(emp => ({ id: `sh_${emp.principal}`, employeeId: emp.principal, start: new Date(new Date().setHours(8, 0, 0, 0)).toISOString(), end: new Date(new Date().setHours(17, 0, 0, 0)).toISOString(), status: pick(['ClockedIn', 'Scheduled', 'ClockedIn', 'Completed']), department: emp.role.split('.')[1] || 'General' }));
export const PAYROLL_HISTORY: PayrollRun[] = EMPLOYEES.slice(0, 20).map(emp => ({ id: `pr_${emp.principal}`, employeeId: emp.principal, periodStart: '2026-01-01', periodEnd: '2026-01-14', basePay: 600, overtimePay: 50, tips: 100, deductions: 20, netPay: 730, status: 'Paid' }));

export const HK_INVENTORY = [
    { id: 'hki_01', name: 'Bath Towel (White)', category: 'Linen', stock: 2500, par: 3000, unit: 'pcs' },
    { id: 'hki_02', name: 'Hand Towel', category: 'Linen', stock: 2800, par: 3000, unit: 'pcs' },
    { id: 'hki_03', name: 'Shampoo (50ml)', category: 'Amenity', stock: 1200, par: 5000, unit: 'btl' },
    { id: 'hki_04', name: 'Conditioner (50ml)', category: 'Amenity', stock: 4500, par: 5000, unit: 'btl' },
    { id: 'hki_05', name: 'All-Purpose Cleaner', category: 'Chemical', stock: 50, par: 100, unit: 'L' },
    { id: 'hki_06', name: 'Toilet Paper', category: 'Paper', stock: 800, par: 2000, unit: 'roll' },
];

export const MASTER_INVENTORY: MasterInventoryItem[] = [
    // Food & Bev (Mapped roughly to ingredients)
    { id: 'inv_01', sku: 'BH-F-HAL-001', name: 'Lamb Shoulder (Halal)', category: 'Food', unit: 'kg', costPerUnit: 9.00, totalStock: 80, parLevel: 150, reorderPoint: 50, locations: [{ locationId: 'out_pearl', locationName: 'The Pearl', stock: 20 }, { locationId: 'out_spice', locationName: 'Spice Route', stock: 30 }, { locationId: 'store_main', locationName: 'Main Freezer', stock: 30 }] },
    { id: 'inv_02', sku: 'BH-F-HAL-004', name: 'Wagyu Beef A5', category: 'Food', unit: 'kg', costPerUnit: 60.00, totalStock: 15, parLevel: 30, reorderPoint: 10, locations: [{ locationId: 'out_rooftop', locationName: 'Rooftop', stock: 8 }, { locationId: 'out_nippon', locationName: 'Nippon Zen', stock: 7 }] },
    { id: 'inv_03', sku: 'BH-F-HAL-003', name: 'Saffron (Premium)', category: 'Food', unit: 'g', costPerUnit: 1.50, totalStock: 450, parLevel: 1000, reorderPoint: 300, locations: [{ locationId: 'out_spice', locationName: 'Spice Route', stock: 200 }, { locationId: 'store_dry', locationName: 'Dry Store', stock: 250 }] },
    { id: 'inv_04', sku: 'BV-SPIRIT-001', name: 'Gin (Premium)', category: 'Beverage', unit: 'btl', costPerUnit: 18.00, totalStock: 12, parLevel: 40, reorderPoint: 15, locations: [{ locationId: 'out_nebula', locationName: 'Nebula', stock: 4 }, { locationId: 'out_pool', locationName: 'Pool Bar', stock: 8 }] },
    { id: 'inv_05', sku: 'BV-MIXER-001', name: 'Tonic Water', category: 'Beverage', unit: 'case', costPerUnit: 12.00, totalStock: 50, parLevel: 80, reorderPoint: 30, locations: [{ locationId: 'out_nebula', locationName: 'Nebula', stock: 20 }, { locationId: 'store_bev', locationName: 'Bev Store', stock: 30 }] },
    
    // Housekeeping
    { id: 'inv_hk_01', sku: 'HK-LINEN-001', name: 'Bath Towel (White)', category: 'Linen', unit: 'pcs', costPerUnit: 4.50, totalStock: 2500, parLevel: 3000, reorderPoint: 2600, locations: [{ locationId: 'dept_hk', locationName: 'HK Main', stock: 2000 }, { locationId: 'floor_1', locationName: 'Floor 1 Pantry', stock: 500 }] },
    { id: 'inv_hk_03', sku: 'HK-AMEN-001', name: 'Shampoo (50ml)', category: 'Amenity', unit: 'btl', costPerUnit: 0.80, totalStock: 1200, parLevel: 5000, reorderPoint: 1500, locations: [{ locationId: 'dept_hk', locationName: 'HK Main', stock: 1200 }] }, // Low Stock Example
];

// ... (Keep SUPPLIERS, GL_ACCOUNTS, LEDGER_ENTRIES, PROCUREMENT_REQUESTS, RFQS, PURCHASE_ORDERS, RECEIPTS, INGREDIENTS)
export const SUPPLIERS: Supplier[] = [
  { id: 'sup_01', name: 'Manama Fresh', category: 'Food', rating: 4.5, paymentTerms: 'Net 30', currency: 'BHD', complianceFlags: { halal: true, zatca: true, sustainable: false, isoCertified: true }, contactEmail: 'orders@manamafresh.bh', historicalPerformance: [] },
  { id: 'sup_02', name: 'Gulf Meats', category: 'Food', rating: 4.8, paymentTerms: 'Net 15', currency: 'BHD', complianceFlags: { halal: true, zatca: true, sustainable: true, isoCertified: true }, contactEmail: 'sales@gulfmeats.bh', historicalPerformance: [] },
  { id: 'sup_03', name: 'Bahrain Linens', category: 'Operating Supplies', rating: 3.8, paymentTerms: 'Net 45', currency: 'BHD', complianceFlags: { halal: false, zatca: true, sustainable: false, isoCertified: false }, contactEmail: 'info@bahrainlinens.com', historicalPerformance: [] },
  { id: 'sup_04', name: 'Tokyo Imports', category: 'Food', rating: 4.9, paymentTerms: 'Net 30', currency: 'BHD', complianceFlags: { halal: true, zatca: true, sustainable: false, isoCertified: true }, contactEmail: 'sales@tokyoimports.bh', historicalPerformance: [] },
  { id: 'sup_05', name: 'Italiano Provisions', category: 'Food', rating: 4.2, paymentTerms: 'Net 30', currency: 'BHD', complianceFlags: { halal: true, zatca: true, sustainable: false, isoCertified: true }, contactEmail: 'orders@italiano.bh', historicalPerformance: [] }
];
export const GL_ACCOUNTS: GLAccount[] = [
  { id: 'gl_01', code: '4000', name: 'F&B Revenue', type: 'Revenue', balance: 150000 },
  { id: 'gl_02', code: '5000', name: 'F&B Cost of Sales', type: 'Expense', balance: 45000 },
  { id: 'gl_03', code: '1000', name: 'Cash', type: 'Asset', balance: 50000 },
  { id: 'gl_04', code: '2000', name: 'Accounts Payable', type: 'Liability', balance: 12000 },
  { id: 'gl_05', code: '1200', name: 'Inventory Asset', type: 'Asset', balance: 25000 },
];
export const LEDGER_ENTRIES: LedgerEntry[] = [
    { id: 'le_001', accountId: 'gl_01', amount: 1250, type: 'Credit', description: 'Daily F&B Revenue', date: Date.now() - 86400000, complianceFlag: 'ZATCA' },
    { id: 'le_002', accountId: 'gl_03', amount: 1250, type: 'Debit', description: 'Daily Cash Revenue', date: Date.now() - 86400000 }
];
export const PROCUREMENT_REQUESTS: ProcurementRequest[] = [
  { id: 'req_001', requesterId: 'emp_10', department: 'F&B', items: [{ description: 'Premium Saffron', qty: 100, unit: 'g', estimatedCost: 150 }], status: 'Pending Approval', dateRequested: Date.now() - 3600000, priority: 'High', notes: 'Urgent for Royal Wedding event', aiSuggested: true }
];
export const RFQS: RFQ[] = [
  { id: 'rfq_001', requestId: 'req_100', items: [{ description: 'Lamb Shoulder', qty: 50, unit: 'kg' }], invitedSuppliers: ['sup_01', 'sup_02'], bids: [], status: 'Open', deadline: Date.now() + 86400000, dateIssued: Date.now() - 86400000 }
];
export const PURCHASE_ORDERS: PurchaseOrder[] = [
  { id: 'po_1003', rfqId: 'rfq_001', supplierId: 'sup_01', items: [{ description: 'Lamb Shoulder', qty: 50, unit: 'kg', cost: 9, total: 450 }], total: 450, currency: 'BHD', status: 'Sent', dateIssued: Date.now() - 4000000, expectedDelivery: Date.now() + 86400000, complianceChecked: true, ePoFlag: true },
  { id: 'po_1004', supplierId: 'sup_04', items: [{ description: 'Wagyu Beef A5', qty: 10, unit: 'kg', cost: 60, total: 600 }], total: 600, currency: 'BHD', status: 'Sent', dateIssued: Date.now() - 2000000, expectedDelivery: Date.now(), complianceChecked: true, ePoFlag: true }
];
export const RECEIPTS: Receipt[] = [];
export const INGREDIENTS: Ingredient[] = [
  { id: 'ing_01', itemCode: 'BH-F-HAL-001', name: 'Lamb Shoulder (Halal)', unit: 'kg', costPerUnit: 9.00, supplierId: 'sup_01', isHalal: true, allergens: [], traceabilityLog: 'Verified Manama Fresh Source' },
  { id: 'ing_02', itemCode: 'BH-F-HAL-002', name: 'Basmati Rice', unit: 'kg', costPerUnit: 1.20, supplierId: 'sup_01', isHalal: true, allergens: [], traceabilityLog: 'Batch #9923' },
  { id: 'ing_03', itemCode: 'BH-F-HAL-003', name: 'Saffron (Premium)', unit: 'g', costPerUnit: 1.50, supplierId: 'sup_01', isHalal: true, allergens: [], traceabilityLog: 'Import Iran - Cert #55' },
  { id: 'ing_04', itemCode: 'BH-F-HAL-004', name: 'Wagyu Beef A5', unit: 'kg', costPerUnit: 60.00, supplierId: 'sup_02', isHalal: true, allergens: [], traceabilityLog: 'Kobe Cert #21' }
];

export const RECIPE_DRAFTS: RecipeDraft[] = [];
export const RECIPES: Recipe[] = [];

export const MOCK_MESSAGES: CommsMessage[] = [
  { id: 'msg_001', senderId: 'emp_10', receiverId: 'group_fnb', type: 'Chat', content: 'We are running low on Saffron for the Royal Wedding prep.', timestamp: Date.now() - 3600000, read: true, threadId: 'th_001' }
];

export const MOCK_TASKS: Task[] = [
  { id: 'task_001', title: 'Restock Saffron', description: 'Urgent request for F&B event.', department: 'General', assigneeId: 'emp_12', delegatorId: 'emp_10', priority: 'High', status: 'In Progress', dueDate: Date.now() + 86400000, aiSuggested: true, acceptedBy: 'emp_12' },
  { id: 'task_002', title: 'Room 102 Deep Clean', description: 'Guest checked out late, needs rapid turnaround.', department: 'Housekeeping', assigneeId: undefined, delegatorId: 'system', priority: 'Medium', status: 'Open', dueDate: Date.now() + 7200000, aiSuggested: true },
  { id: 'task_003', title: 'Refill Mini Bar 204', description: 'Guest requested extra sparkling water.', department: 'MiniBar', assigneeId: undefined, delegatorId: 'system', priority: 'Low', status: 'Open', dueDate: Date.now() + 3600000, aiSuggested: false }
];

export const MOCK_INCIDENTS: Incident[] = [
  { id: 'inc_001', type: 'Guest Complaint', description: 'AC in Room 102 making loud noise.', reportedBy: 'emp_55', priority: 'High', status: 'Investigating', timestamp: Date.now() - 7200000, complianceFlags: { pdpl: false, zatca: false }, aiRouting: 'Auto-routed to Engineering Supervisor' }
];

export const CLEANING_HISTORY = [
    { id: 'cl_01', roomId: '101', date: Date.now() - 86400000, staffId: 'emp_55', type: 'Daily Service', duration: 25, score: 5 },
    { id: 'cl_02', roomId: '1050', date: Date.now() - 172800000, staffId: 'emp_60', type: 'Deep Clean', duration: 90, score: 5 },
];

export const ROOM_ASSETS = [
    { id: 'ra_01', name: 'Smart TV 55"', serial: 'SN-99283', status: 'Functional', lastChecked: Date.now() - 10000000 },
    { id: 'ra_02', name: 'Minibar Fridge', serial: 'MB-221', status: 'Functional', lastChecked: Date.now() - 10000000 },
    { id: 'ra_03', name: 'Digital Safe', serial: 'DS-110', status: 'Functional', lastChecked: Date.now() - 10000000 },
];

export const MOCK_SUGGESTIONS: Suggestion[] = [
    { 
        id: 'sug_001', 
        sourceId: 'emp_22', 
        sourceName: 'Staff.Kitchen.Cook', 
        role: 'Staff Bot', 
        type: 'Error Report', 
        module: 'POS', 
        content: 'Failed to push order #po_3992 to KDS. Network latency spike detected.', 
        technicalDetails: 'Timeout > 5000ms on WebSocket connection.',
        priority: 'High', 
        status: 'New', 
        timestamp: Date.now() - 100000 
    },
    { 
        id: 'sug_002', 
        sourceId: 'guest_101', 
        sourceName: 'Guest Bot (Room 101)', 
        role: 'Guest Bot', 
        type: 'Improvement', 
        module: 'App', 
        content: 'I tried to book a spa appointment but the time slot selector is confusing. Make it a simple list.', 
        priority: 'Medium', 
        status: 'Analyzing', 
        timestamp: Date.now() - 500000 
    }
];

export const ITEM_PRICE_HISTORY = [
    { itemId: 'inv_01', date: '2025-10-01', price: 8.50 },
    { itemId: 'inv_01', date: '2025-11-01', price: 8.80 },
    { itemId: 'inv_01', date: '2025-12-01', price: 9.00 },
    { itemId: 'inv_02', date: '2025-10-01', price: 55.00 },
    { itemId: 'inv_02', date: '2025-12-01', price: 60.00 },
];

export const ROOM_MAINTENANCE_LOG = [
    { id: 'mn_01', roomId: '101', date: Date.now() - 500000000, issue: 'AC Filter Replacement', status: 'Closed', cost: 25 },
    { id: 'mn_02', roomId: '102', date: Date.now() - 86400000, issue: 'Leaky Faucet', status: 'In Progress', cost: 0 },
    { id: 'mn_03', roomId: '1050', date: Date.now() - 200000000, issue: 'Jacuzzi Pump Check', status: 'Closed', cost: 150 },
];

export const CANDIDATES: Candidate[] = [
    { id: 'cand_01', name: 'Sara Jones', roleApplied: 'Front Desk Agent', stage: 'Interview', matchScore: 92, notes: 'Great experience with Opera PMS.', appliedDate: Date.now() - 86400000 * 2 },
    { id: 'cand_02', name: 'Mike Chen', roleApplied: 'Sous Chef', stage: 'Screening', matchScore: 85, notes: 'Strong Asian cuisine background.', appliedDate: Date.now() - 86400000 * 5 },
    { id: 'cand_03', name: 'Layla Al-Sayed', roleApplied: 'Housekeeping Supervisor', stage: 'Applied', matchScore: 60, notes: 'Lack of luxury experience.', appliedDate: Date.now() - 3600000 },
    { id: 'cand_04', name: 'John Smith', roleApplied: 'Bartender', stage: 'Offer', matchScore: 95, notes: 'Mixology certified.', appliedDate: Date.now() - 86400000 * 10 },
];

export const TRAINING_MODULES: TrainingModule[] = [
    { id: 'tm_01', title: 'Luxury Guest Etiquette', category: 'Soft Skills', duration: 45, assignedToRoles: ['FrontOffice', 'Concierge', 'F&B'], aiGeneratedContent: true, completionRate: 85 },
    { id: 'tm_02', title: 'Food Safety & HACCP', category: 'Compliance', duration: 60, assignedToRoles: ['Kitchen', 'F&B'], aiGeneratedContent: false, completionRate: 98 },
    { id: 'tm_03', title: 'Singularity OS POS Mastery', category: 'Technical', duration: 30, assignedToRoles: ['F&B', 'Bar'], aiGeneratedContent: true, completionRate: 70 },
];

export const YIELD_RULES: YieldRule[] = [
    { id: 'yr_01', name: 'High Occupancy Surge', condition: 'Occupancy > 85%', action: 'Increase BAR +10%', isActive: true, aiConfidence: 98 },
    { id: 'yr_02', name: 'Last Minute Drop', condition: 'Occupancy < 50% & Lead Time < 24h', action: 'Decrease BAR -15%', isActive: false, aiConfidence: 65 },
    { id: 'yr_03', name: 'Weekend Leisure', condition: 'Day = Friday/Saturday', action: 'Min Stay 2 Nights', isActive: true, aiConfidence: 90 },
];

// --- NEW MOCK DATA FOR 20 MISSING MODULES ---

export const EVENTS: BanquetEvent[] = [
    { id: 'evt_01', name: 'Royal Wedding - Al Khalifa', clientName: 'Royal Family', type: 'Wedding', startDate: '2026-03-15T14:00:00', endDate: '2026-03-15T23:00:00', pax: 500, venueId: 'ven_ballroom', status: 'Definite', totalValue: 45000 },
    { id: 'evt_02', name: 'FinTech Summit 2026', clientName: 'Bahrain EDB', type: 'Conference', startDate: '2026-02-10T09:00:00', endDate: '2026-02-12T17:00:00', pax: 200, venueId: 'ven_conf_a', status: 'Tentative', totalValue: 12000 }
];

export const VISITORS: Visitor[] = [
    { id: 'vis_01', fullName: 'Contractor - Chillers', hostEmployeeId: 'emp_05', purpose: 'Maintenance', checkInTime: Date.now() - 3600000, status: 'On Site', badgeNumber: 'V-102' },
    { id: 'vis_02', fullName: 'Health Inspector', hostEmployeeId: 'emp_01', purpose: 'Audit', checkInTime: Date.now() - 7200000, checkOutTime: Date.now() - 1000000, status: 'Checked Out', badgeNumber: 'V-105' }
];

export const ASSETS: Asset[] = [
    { id: 'ast_01', name: 'Chiller Unit #1', category: 'HVAC', location: 'Roof', installDate: Date.now() - 31536000000 * 2, warrantyEnd: Date.now() + 31536000000 * 3, healthScore: 92, nextServiceDate: Date.now() + 86400000 * 30 },
    { id: 'ast_02', name: 'Main Boiler', category: 'Plumbing', location: 'Basement', installDate: Date.now() - 31536000000 * 5, warrantyEnd: Date.now() - 10000, healthScore: 78, nextServiceDate: Date.now() + 86400000 * 5 }
];

export const MAINTENANCE_TASKS: MaintenanceTask[] = [
    { id: 'mt_01', assetId: 'ast_01', type: 'Preventive', description: 'Quarterly Filter Change', priority: 'Medium', status: 'Open' },
    { id: 'mt_02', assetId: 'ast_02', type: 'Corrective', description: 'Pressure Valve Leak', priority: 'High', status: 'In Progress', technicianId: 'emp_eng_01' }
];
