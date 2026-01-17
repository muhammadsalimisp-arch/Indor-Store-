
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import MasterProducts from './pages/MasterProducts';
import Sold from './pages/Sold';
import Purchase from './pages/Purchase';
import BioMedical from './pages/BioMedical';
import ElectronicItems from './pages/ElectronicItems';
import ShortProducts from './pages/ShortProducts';
import Admin from './pages/Admin';
import ComplainPage from './pages/Complain';
import Profile from './pages/Profile';
import SignIn from './pages/SignIn';
import Wash from './pages/Wash';
import { StoreProvider } from './store';

const App: React.FC = () => {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route path="/signin" element={<SignIn />} />
          <Route path="/" element={<Layout><Dashboard /></Layout>} />
          <Route path="/products" element={<Layout><Products /></Layout>} />
          <Route path="/sold" element={<Layout><Sold /></Layout>} />
          <Route path="/purchase" element={<Layout><Purchase /></Layout>} />
          <Route path="/wash" element={<Layout><Wash /></Layout>} />
          <Route path="/biomedical" element={<Layout><BioMedical /></Layout>} />
          <Route path="/electronics" element={<Layout><ElectronicItems /></Layout>} />
          <Route path="/master" element={<Layout><MasterProducts /></Layout>} />
          <Route path="/short" element={<Layout><ShortProducts /></Layout>} />
          <Route path="/admin" element={<Layout><Admin /></Layout>} />
          <Route path="/complain" element={<Layout><ComplainPage /></Layout>} />
          <Route path="/profile" element={<Layout><Profile /></Layout>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
};

export default App;
