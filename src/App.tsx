import React from 'react';
import { Layout } from './components/Layout';
import { PharmacyProvider, usePharmacy } from './context/PharmacyContext';
import { AlertsPage } from './pages/AlertsPage';
import { AlternativesPage } from './pages/AlternativesPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExpiredPage } from './pages/ExpiredPage';
import { LoginPage } from './pages/LoginPage';
import { MedicinesPage } from './pages/MedicinesPage';
import { PosPage } from './pages/PosPage';
import { ReportsPage } from './pages/ReportsPage';
import { StockPage } from './pages/StockPage';
import { SuppliersPage } from './pages/SuppliersPage';
import { UsersPage } from './pages/UsersPage';

const AppRouter: React.FC = () => {
  const { currentUser, activePage } = usePharmacy();

  if (!currentUser) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'medicines':
        return <MedicinesPage />;
      case 'stock':
        return <StockPage />;
      case 'expired':
        return <ExpiredPage />;
      case 'pos':
        return <PosPage />;
      case 'suppliers':
        return <SuppliersPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'alternatives':
        return <AlternativesPage />;
      case 'reports':
        return <ReportsPage />;
      case 'users':
        return <UsersPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
};

export default function App() {
  return (
    <PharmacyProvider>
      <AppRouter />
    </PharmacyProvider>
  );
}
