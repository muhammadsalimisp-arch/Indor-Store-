
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Product, Transaction, BioMedicalLog, ElectronicItem, Complain, WashEntry, BioMedicalNote } from './types';

interface BioInventoryItem {
  name: string;
  stock: number;
  unit: string;
}

interface StoreContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  masterProducts: Product[];
  setMasterProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  bioLogs: BioMedicalLog[];
  setBioLogs: React.Dispatch<React.SetStateAction<BioMedicalLog[]>>;
  bioNotes: BioMedicalNote[];
  setBioNotes: React.Dispatch<React.SetStateAction<BioMedicalNote[]>>;
  bioInventory: BioInventoryItem[];
  setBioInventory: React.Dispatch<React.SetStateAction<BioInventoryItem[]>>;
  electronics: ElectronicItem[];
  setElectronics: React.Dispatch<React.SetStateAction<ElectronicItem[]>>;
  complains: Complain[];
  setComplains: React.Dispatch<React.SetStateAction<Complain[]>>;
  admins: User[];
  setAdmins: React.Dispatch<React.SetStateAction<User[]>>;
  washLogs: WashEntry[];
  setWashLogs: React.Dispatch<React.SetStateAction<WashEntry[]>>;
  isLoggedIn: boolean;
  logout: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('prime_hospital_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [admins, setAdmins] = useState<User[]>(() => {
    const saved = localStorage.getItem('prime_hospital_admins');
    return saved ? JSON.parse(saved) : [
      { id: '1', username: 'Md Salim', name: 'Md Salim', role: 'Super Admin', employeeId: 'SA001', password: '2580' },
      { id: '2', username: 'Shahadat', name: 'Shahadat', role: 'Admin', employeeId: 'A001', password: '1234' }
    ];
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('prime_hospital_products');
    return saved ? JSON.parse(saved) : [];
  });

  const [masterProducts, setMasterProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('prime_hospital_master_products');
    return saved ? JSON.parse(saved) : [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('prime_hospital_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [bioLogs, setBioLogs] = useState<BioMedicalLog[]>(() => {
    const saved = localStorage.getItem('prime_hospital_bio');
    return saved ? JSON.parse(saved) : [];
  });

  const [bioNotes, setBioNotes] = useState<BioMedicalNote[]>(() => {
    const saved = localStorage.getItem('prime_hospital_bio_notes');
    return saved ? JSON.parse(saved) : [];
  });

  const [bioInventory, setBioInventory] = useState<BioInventoryItem[]>(() => {
    const saved = localStorage.getItem('prime_hospital_bio_inv');
    return saved ? JSON.parse(saved) : [
      { name: 'Oxygen', stock: 65, unit: 'pcs' },
      { name: 'Big Oxygen', stock: 41, unit: 'pcs' },
      { name: 'Oxygen Metter', stock: 49, unit: 'pcs' },
      { name: 'Oxygen Stan', stock: 55, unit: 'pcs' },
      { name: 'Nitrogen - 3kg', stock: 5, unit: 'pcs' },
      { name: 'Nitrogen - 5kg', stock: 3, unit: 'pcs' },
      { name: 'Carbon - 3kg', stock: 6, unit: 'pcs' },
      { name: 'Carbon - 5kg', stock: 4, unit: 'pcs' },
    ];
  });

  const [electronics, setElectronics] = useState<ElectronicItem[]>(() => {
    const saved = localStorage.getItem('prime_hospital_electronics');
    return saved ? JSON.parse(saved) : [];
  });

  const [complains, setComplains] = useState<Complain[]>(() => {
    const saved = localStorage.getItem('prime_hospital_complains');
    return saved ? JSON.parse(saved) : [];
  });

  const [washLogs, setWashLogs] = useState<WashEntry[]>(() => {
    const saved = localStorage.getItem('prime_hospital_wash');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('prime_hospital_user', JSON.stringify(user));
    // If user info is updated in state, sync it with the admins list if applicable
    if (user && user.id !== 'guest') {
      setAdmins(prev => prev.map(a => a.id === user.id ? user : a));
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('prime_hospital_admins', JSON.stringify(admins));
    localStorage.setItem('prime_hospital_products', JSON.stringify(products));
    localStorage.setItem('prime_hospital_master_products', JSON.stringify(masterProducts));
    localStorage.setItem('prime_hospital_transactions', JSON.stringify(transactions));
    localStorage.setItem('prime_hospital_bio', JSON.stringify(bioLogs));
    localStorage.setItem('prime_hospital_bio_notes', JSON.stringify(bioNotes));
    localStorage.setItem('prime_hospital_bio_inv', JSON.stringify(bioInventory));
    localStorage.setItem('prime_hospital_electronics', JSON.stringify(electronics));
    localStorage.setItem('prime_hospital_complains', JSON.stringify(complains));
    localStorage.setItem('prime_hospital_wash', JSON.stringify(washLogs));
  }, [admins, products, masterProducts, transactions, bioLogs, bioNotes, bioInventory, electronics, complains, washLogs]);

  const logout = () => {
    setUser(null);
    localStorage.removeItem('prime_hospital_user');
  };

  return (
    <StoreContext.Provider value={{
      user, setUser, products, setProducts, masterProducts, setMasterProducts, transactions, setTransactions,
      bioLogs, setBioLogs, bioNotes, setBioNotes, bioInventory, setBioInventory, electronics, setElectronics, complains, setComplains,
      admins, setAdmins, washLogs, setWashLogs, isLoggedIn: !!user, logout
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
