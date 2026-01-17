
export type Role = 'Super Admin' | 'Admin' | 'Guest';

export interface User {
  id: string;
  username: string;
  name: string;
  role: Role;
  phone?: string;
  dob?: string;
  employeeId?: string;
  joiningDate?: string;
  department?: string;
  position?: string;
  avatar?: string;
  address?: string;
  email?: string;
  password?: string; // Storing password in user object for persistent changes
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: string;
  subCategory: string;
  unit: string;
  quantity: number;
  purchasePrice: number;
  location: string;
  minStock: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  date: string;
  productId: string;
  productName: string;
  type: 'sold' | 'purchase';
  quantity: number;
  purpose?: string;
  address?: string;
  processedBy: string;
  floor?: string;
  person?: string;
  balanceBefore: number;
  balanceAfter: number;
}

export interface BioMedicalLog {
  id: string;
  date: string;
  gasType: string;
  perIn: number;
  perOut: number;
  inTime: string;
  outTime: string;
  receivedBy: string;
}

export interface BioMedicalNote {
  id: string;
  subject: string;
  content: string;
  author: string;
  createdAt: string;
}

export type ElectronicStatus = 'Working' | 'Not working' | 'Missing' | 'Not Available';

export interface ElectronicItem {
  id: string;
  floor: string;
  cabinNo: string;
  acStatus: ElectronicStatus;
  tvStatus: ElectronicStatus;
  createdAt: string;
}

export type StaffPost = 'আয়া' | 'ক্লিনার' | 'ওয়ার্ড বয়';
export type DutyTime = 'সকাল' | 'বিকাল' | 'নাইট';

export interface Complain {
  id: string;
  date: string;
  floorName: string;
  cabinName: string;
  itemName: string;
  
  // Victim (যিনি মালামাল হারিয়েছেন)
  victimName: string;
  victimPost: StaffPost;
  victimDutyTime: DutyTime;
  
  // Complainant (যিনি অভিযোগ করেন)
  complainantName: string;
  complainantPost: StaffPost;
  complainantDutyTime: DutyTime;
  
  note: string;
  status: 'Pending' | 'Processing' | 'Solved';
  adminRemarks: string;
  createdAt: string;
}

export interface WashEntry {
  id: string;
  date: string;
  type: 'Word' | 'ICU';
  itemName: string;
  quantitySent: number;
  quantityReceived: number;
  washBy: string;
  makeBy: string;
}
