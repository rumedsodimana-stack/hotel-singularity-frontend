
// Enums
export enum RoleType {
  GUEST = 'Guest',
  DIRECTOR_OPS = 'Director.Operations',
  GENERAL_MANAGER = 'General Manager',
  STAFF = 'Staff'
}

export enum LoyaltyTier {
  SILVER = 'Silver',
  GOLD = 'Gold',
  PLATINUM = 'Platinum',
  DIAMOND = 'Diamond'
}

export enum RoomStatus {
  CLEAN_READY = 'Clean/Ready',
  OCCUPIED = 'Occupied',
  DIRTY_DEPARTURE = 'Dirty/Departure',
  DIRTY_STAYOVER = 'Dirty/Stayover',
  MINIBAR_PENDING = 'Minibar/Pending',
  MAINTENANCE = 'Maintenance'
}

export enum ReservationStatus {
  CHECKED_IN = 'Checked In',
  CHECKED_OUT = 'Checked Out',
  CONFIRMED = 'Confirmed',
  CANCELLED = 'Cancelled'
}

// Interfaces

export interface UserPreferences {
  temperature?: number;
  halal?: boolean;
  lighting?: string;
  language?: string;
  dietary?: string[];
}

export interface User {
  principal: string;
  role: string | RoleType;
  fullName: string;
  hotelId: string;
  loyaltyTier?: string | LoyaltyTier;
  preferences: UserPreferences;
  valenceHistory: { timestamp: number; score: number }[];
}

export interface Property {
  id: string;
  name: string;
  location: string;
  currency: string;
  taxRate: number;
  timezone: string;
}

export interface RoomType {
  id: string;
  name: string;
  description: string;
  baseRate: number;
  maxOccupancy: number;
  amenities: string[];
  image: string;
}

export interface Room {
  id: string;
  typeId: string;
  number: string;
  status: RoomStatus | string;
  iotStatus: {
    temp: number;
    lights: number;
    doorLocked: boolean;
    carbonFootprint: number; // Feature 15: Sustainability
    humidity: number; // Feature 3: EMS
  };
  currentGuestId?: string;
  assignedReservationId?: string;
}

export interface Reservation {
  id: string;
  guestId: string;
  propertyId: string;
  roomId?: string;
  roomTypeId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  status: ReservationStatus | string;
  folioId: string;
  rateApplied: number;
  noShowProbability: number;
  paymentMethod: string;
  accompanyingGuests: string[];
}

export interface FolioCharge {
  id: string;
  category: string;
  description: string;
  amount: number;
  timestamp: number;
}

export interface Folio {
  id: string;
  reservationId: string;
  charges: FolioCharge[];
  balance: number;
  status: 'Open' | 'Closed';
}

export interface HousekeepingTask {
  id: string;
  roomId: string;
  type: string;
  status: string;
  assignedTo?: string;
}

// POS & F&B
export interface Outlet {
  id: string;
  name: string;
  type: 'Restaurant' | 'Bar' | 'RoomService';
  seatingCapacity: number;
}

export interface MenuItem {
  id: string;
  outletId: string;
  name: string;
  price: number;
  category: string;
  isHalal: boolean;
  isVegan: boolean;
  allergens: string[];
  image?: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  qty: number;
  price: number;
  modifiers?: string[];
}

export interface Table {
  id: string;
  number: string;
  seats: number;
  status: 'Available' | 'Occupied' | 'Reserved' | 'Dirty';
  currentOrderId?: string;
}

export interface PosOrder {
  id: string;
  outletId: string;
  tableId?: string;
  roomId?: string;
  items: OrderItem[];
  status: 'Sent' | 'Served' | 'Paid';
  total: number;
  timestamp: number;
  tips?: number;
}

// Finance & Procurement
export interface GLAccount {
  id: string;
  code: string;
  name: string;
  type: 'Revenue' | 'Expense' | 'Asset' | 'Liability' | 'Equity';
  balance: number;
}

export interface Supplier {
  id: string;
  name: string;
  category: 'Food' | 'Beverage' | 'Operating Supplies' | 'Services';
  rating: number;
  paymentTerms: string;
  currency: string;
  complianceFlags: {
    halal: boolean;
    zatca: boolean;
    sustainable: boolean;
    isoCertified: boolean;
  };
  contactEmail: string;
  historicalPerformance: any[];
}

export interface PurchaseOrder {
  id: string;
  rfqId?: string;
  supplierId: string;
  items: { description: string; qty: number; unit: string; cost: number; total: number }[];
  total: number;
  currency: string;
  status: 'Sent' | 'Received' | 'Partially Received' | 'Draft';
  dateIssued: number;
  expectedDelivery: number;
  complianceChecked: boolean;
  ePoFlag: boolean;
}

export interface ProcurementRequest {
  id: string;
  requesterId: string;
  department: string;
  items: { description: string; qty: number; unit: string; estimatedCost: number }[];
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  dateRequested: number;
  priority: 'Low' | 'Medium' | 'High' | 'Emergency';
  notes?: string;
  aiSuggested?: boolean;
}

export interface RFQ {
  id: string;
  requestId: string;
  items: { description: string; qty: number; unit: string }[];
  invitedSuppliers: string[];
  bids: Bid[];
  status: 'Open' | 'Closed';
  deadline: number;
  dateIssued: number;
}

export interface Bid {
  supplierId: string;
  amount: number;
  date: number;
}

export interface Receipt {
  id: string;
  poId: string;
  date: number;
  itemsReceived: any[];
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: { ingredientId: string; qty: number }[];
}

export interface Ingredient {
  id: string;
  itemCode: string;
  name: string;
  unit: string;
  costPerUnit: number;
  supplierId: string;
  isHalal: boolean;
  allergens: string[];
  traceabilityLog: string;
}

export interface RecipeDraft {
  id: string;
  name: string;
  version: number;
  createdBy: string;
  createdAt: number;
  category: string;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected';
  ingredients: { ingredientId: string; qty: number; unit: string; costImpact: number }[];
  totalCost: number;
  laborCost: number;
  overheadCost: number;
  suggestedPrice: number;
  projectedMargin: number;
  complianceFlags: { halal: boolean };
  aiSuggestions: string[];
  approvedBy?: string;
}

export interface LedgerEntry {
  id: string;
  accountId: string;
  amount: number;
  type: 'Debit' | 'Credit';
  description: string;
  date: number;
  complianceFlag?: string;
}

export interface MasterInventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  costPerUnit: number;
  totalStock: number;
  parLevel: number;
  reorderPoint: number;
  locations: { locationId: string; locationName: string; stock: number }[];
}

// HR Models
export interface EmployeeProfile {
  principal: string;
  fullName: string;
  role: string;
  nationality: string;
  hourlyRate: number;
  overtimeRate: number;
  skills: { name: string; score: number }[];
  performanceScore: number;
  aiPerformanceScore?: number;
  performanceFeedback?: string[];
  status: 'Active' | 'OnLeave' | 'Terminated';
  trainingProgress?: { moduleId: string; status: 'Pending' | 'In Progress' | 'Completed'; score?: number }[];
}

export interface Candidate {
  id: string;
  name: string;
  roleApplied: string;
  stage: 'Applied' | 'Screening' | 'Interview' | 'Offer' | 'Hired';
  matchScore: number; // AI Score
  resumeUrl?: string;
  notes: string;
  appliedDate: number;
}

export interface TrainingModule {
  id: string;
  title: string;
  category: 'Service' | 'Compliance' | 'Technical' | 'Soft Skills';
  duration: number; // minutes
  assignedToRoles: string[];
  aiGeneratedContent: boolean;
  completionRate: number;
}

export interface Shift {
  id: string;
  employeeId: string;
  start: string;
  end: string;
  actualStart?: string;
  actualEnd?: string;
  status: 'Scheduled' | 'ClockedIn' | 'Completed' | 'Absent';
  department: string;
}

export interface PayrollRun {
  id: string;
  employeeId: string;
  periodStart: string;
  periodEnd: string;
  basePay: number;
  overtimePay: number;
  tips: number;
  deductions: number;
  netPay: number;
  status: 'Draft' | 'Approved' | 'Paid';
}

// PMS - REVENUE MANAGEMENT EXPANSION
export interface YieldRule {
  id: string;
  name: string;
  condition: string; // e.g. "Occupancy > 80%"
  action: string; // e.g. "Increase Rate +15%"
  isActive: boolean;
  aiConfidence: number;
}

// ---------------- NEW: EVENTS & CATERING (Replacing Salesforce/Delphi) ----------------
export interface BanquetEvent {
  id: string;
  name: string;
  clientName: string;
  type: 'Wedding' | 'Conference' | 'Gala' | 'Meeting';
  startDate: string;
  endDate: string;
  pax: number;
  venueId: string;
  status: 'Tentative' | 'Definite' | 'Actualized' | 'Cancelled';
  totalValue: number;
  bfeoUrl?: string; // Digital BEO
}

// ---------------- NEW: ENGINEERING & ASSETS (Replacing HotSOS/TMS) ----------------
export interface Asset {
  id: string;
  name: string;
  category: 'HVAC' | 'Plumbing' | 'Electrical' | 'FF&E';
  location: string;
  installDate: number;
  warrantyEnd: number;
  healthScore: number; // IoT Driven
  nextServiceDate: number;
}

export interface MaintenanceTask {
  id: string;
  assetId: string;
  type: 'Preventive' | 'Corrective';
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Completed';
  technicianId?: string;
}

// ---------------- NEW: SECURITY & VISITORS (Replacing Proxyclick) ----------------
export interface Visitor {
  id: string;
  fullName: string;
  hostEmployeeId: string;
  purpose: string;
  checkInTime: number;
  checkOutTime?: number;
  status: 'On Site' | 'Checked Out';
  badgeNumber?: string;
}

// ---------------- COMMUNICATION & INCIDENTS ----------------

export type Priority = 'Low' | 'Medium' | 'High' | 'Critical' | 'Urgent';

export interface CommsMessage {
  id: string;
  senderId: string; // Principal
  receiverId: string; // Principal or Group ID
  type: 'Chat' | 'Email' | 'Alert';
  content: string;
  attachments?: string[]; // URLs
  timestamp: number;
  read: boolean;
  threadId?: string;
}

export type TaskDepartment = 'Housekeeping' | 'MiniBar' | 'IRD' | 'Concierge' | 'Maintenance' | 'General' | 'Kitchen' | 'Bar' | 'Security' | 'Events';

export interface Task {
  id: string;
  title: string;
  description: string;
  department: TaskDepartment; // Routing Logic
  assigneeId?: string; // Principal, initially null if auto-delegated to pool
  delegatorId: string; // Principal
  acceptedBy?: string; // Staff member who accepted the request
  priority: Priority;
  status: 'Open' | 'In Progress' | 'Done' | 'Blocked';
  dueDate: number;
  aiSuggested: boolean;
  linkedIncidentId?: string;
}

export interface Incident {
  id: string;
  type: 'Guest Complaint' | 'Food Safety' | 'Maintenance' | 'Security' | 'Staff Injury';
  description: string;
  reportedBy: string;
  priority: Priority;
  status: 'Reported' | 'Investigating' | 'Resolved' | 'Closed';
  resolutionNotes?: string;
  timestamp: number;
  costImpact?: number; // e.g., Compensation
  complianceFlags: {
    pdpl: boolean; // Bahrain Data Privacy
    zatca: boolean; // Financial impact logged
  };
  aiRouting?: string; // "Auto-routed to Engineering"
}

// For Dashboard Analytics
export interface KPI {
  label: string;
  value: string | number;
  trend: number; // Percentage change
  unit?: string;
}

// Chat Message for AI Concierge
export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: number;
  valence?: number; // AI detected sentiment of user message
}

// AI SUGGESTIONS MODULE
export interface Suggestion {
  id: string;
  sourceId: string; // The bot ID (Guest or Staff principal)
  sourceName: string;
  role: 'Guest Bot' | 'Staff Bot';
  type: 'Error Report' | 'Improvement' | 'Feature Request';
  module: 'POS' | 'PMS' | 'Housekeeping' | 'General' | 'App';
  content: string; // The actual suggestion
  technicalDetails?: string; // "Latency > 200ms on /api/orders"
  priority: 'Low' | 'Medium' | 'High';
  status: 'New' | 'Analyzing' | 'Implemented' | 'Ignored';
  timestamp: number;
}

// ---------------- ORACLE AI BACKEND ----------------

export interface OracleContext {
  moduleId: string;
  fieldId?: string;
  currentValue?: any;
  dependencies?: string[];
}

export interface OracleAnalysisResponse {
  analysis: string;
  proposedChanges: {
    target: string;
    action: string;
    value: any;
  }[];
  affectedModules: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
  diagnostics?: string;
}

export interface SystemConfigurationMap {
  modules: {
    [key: string]: {
      name: string;
      config: { [key: string]: any };
      dependencies: string[];
    };
  };
  flows: {
    [key: string]: {
      source: string;
      trigger: string;
      target: string;
      action: string;
    };
  };
}
