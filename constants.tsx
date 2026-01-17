
import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  PlusSquare, 
  Activity, 
  Tv, 
  Database, 
  AlertTriangle, 
  UserCog, 
  MessageSquare, 
  UserCircle,
  Shirt
} from 'lucide-react';

export const NAVIGATION_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
  { id: 'all-products', label: 'All Products', icon: <Package size={20} />, path: '/products' },
  { id: 'sold', label: 'Sold', icon: <ShoppingCart size={20} />, path: '/sold' },
  { id: 'purchase', label: 'Purchase', icon: <PlusSquare size={20} />, path: '/purchase' },
  { id: 'wash', label: 'Wash', icon: <Shirt size={20} />, path: '/wash' },
  { id: 'bio-medical', label: 'Bio Medical', icon: <Activity size={20} />, path: '/biomedical' },
  { id: 'electronics', label: 'Electronic Items', icon: <Tv size={20} />, path: '/electronics' },
  { id: 'master-products', label: 'Master Products', icon: <Database size={20} />, path: '/master' },
  { id: 'short-products', label: 'Short Products', icon: <AlertTriangle size={20} />, path: '/short' },
  { id: 'admin', label: 'Admin', icon: <UserCog size={20} />, path: '/admin' },
  { id: 'complain', label: 'Complain', icon: <MessageSquare size={20} />, path: '/complain' },
  { id: 'profile', label: 'Profile', icon: <UserCircle size={20} />, path: '/profile' },
];

export const GAS_TYPES = [
  'Oxygen - 1.3kg',
  'Big Oxygen',
  'Nitrogen - 3kg',
  'Nitrogen - 5kg',
  'Carbon - 3kg',
  'Carbon - 5kg'
];

export const BIOMEDICAL_INVENTORY = [
  { name: 'Oxygen', stock: 65, unit: 'pcs' },
  { name: 'Big Oxygen', stock: 41, unit: 'pcs' },
  { name: 'Oxygen Metter', stock: 49, unit: 'pcs' },
  { name: 'Oxygen Stan', stock: 55, unit: 'pcs' },
  { name: 'Nitrogen - 3kg', stock: 5, unit: 'pcs' },
  { name: 'Nitrogen - 5kg', stock: 3, unit: 'pcs' },
  { name: 'Carbon - 3kg', stock: 6, unit: 'pcs' },
  { name: 'Carbon - 5kg', stock: 4, unit: 'pcs' },
];

export const WASH_CATEGORIES = ['Word', 'ICU'] as const;

export const WASH_ITEMS = {
  Word: ['বেডশীট', 'বালিশের কাভার', 'কম্বল', 'কম্বলের কাভার', 'পর্দা', 'তোয়ালিয়া', 'MRI', 'OT'],
  ICU: ['বেডশীট', 'বালিশের কাভার', 'কম্বল', 'কম্বলের কাভার', 'পর্দা', 'তোয়ালিয়া', 'গাউন']
} as const;

export const WASH_PERSONNEL = ['বেলাল', 'কাশেম', 'মারুফ'];
