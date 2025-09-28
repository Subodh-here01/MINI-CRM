import React, { useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { LoginScreen } from './components/auth/LoginScreen';
import { RegisterScreen } from './components/auth/RegisterScreen';
import { Navigation } from './components/layout/Navigation';
import { Dashboard } from './components/dashboard/Dashboard';
import { CustomerList } from './components/customers/CustomerList';
import { CustomerForm } from './components/customers/CustomerForm';
import { CustomerDetails } from './components/customers/CustomerDetails';
import { LeadsList } from './components/leads/LeadsList';
import { LeadForm } from './components/leads/LeadForm';
import { Toaster } from './components/ui/sonner';

type AuthMode = 'login' | 'register';
type Screen = 'dashboard' | 'customers' | 'leads';
type CustomerScreen = 'list' | 'details' | 'form';
type LeadScreen = 'list' | 'form';

function AuthWrapper() {
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  if (authMode === 'login') {
    return (
      <LoginScreen onSwitchToRegister={() => setAuthMode('register')} />
    );
  }

  return (
    <RegisterScreen onSwitchToLogin={() => setAuthMode('login')} />
  );
}

function MainApp() {
  const { state } = useApp();
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [customerScreen, setCustomerScreen] = useState<CustomerScreen>('list');
  const [leadScreen, setLeadScreen] = useState<LeadScreen>('list');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [leadCustomerId, setLeadCustomerId] = useState<string | null>(null);

  if (!state.isAuthenticated) {
    return <AuthWrapper />;
  }

  const handleScreenChange = (screen: string) => {
    setActiveScreen(screen as Screen);
    // Reset sub-screens when changing main screen
    setCustomerScreen('list');
    setLeadScreen('list');
    setSelectedCustomerId(null);
    setEditingCustomerId(null);
    setEditingLeadId(null);
    setLeadCustomerId(null);
  };

  const renderCustomerScreen = () => {
    switch (customerScreen) {
      case 'details':
        return (
          <CustomerDetails
            customerId={selectedCustomerId!}
            onBack={() => {
              setCustomerScreen('list');
              setSelectedCustomerId(null);
            }}
            onEdit={() => {
              setEditingCustomerId(selectedCustomerId);
              setCustomerScreen('form');
            }}
          />
        );
      case 'form':
        return (
          <CustomerForm
            customerId={editingCustomerId}
            onBack={() => {
              setCustomerScreen(editingCustomerId ? 'details' : 'list');
              setEditingCustomerId(null);
            }}
            onSave={() => {
              setCustomerScreen(editingCustomerId ? 'details' : 'list');
              setEditingCustomerId(null);
            }}
          />
        );
      default:
        return (
          <CustomerList
            onSelectCustomer={(id) => {
              setSelectedCustomerId(id);
              setCustomerScreen('details');
            }}
            onEditCustomer={(id) => {
              setEditingCustomerId(id);
              setCustomerScreen('form');
            }}
            onAddCustomer={() => {
              setEditingCustomerId(null);
              setCustomerScreen('form');
            }}
          />
        );
    }
  };

  const renderLeadScreen = () => {
    switch (leadScreen) {
      case 'form':
        return (
          <LeadForm
            customerId={leadCustomerId!}
            leadId={editingLeadId}
            onBack={() => {
              setLeadScreen('list');
              setEditingLeadId(null);
              setLeadCustomerId(null);
            }}
            onSave={() => {
              setLeadScreen('list');
              setEditingLeadId(null);
              setLeadCustomerId(null);
            }}
          />
        );
      default:
        return (
          <LeadsList
            onAddLead={() => {
              // For simplicity, use the first customer if available
              const firstCustomer = state.customers[0];
              if (firstCustomer) {
                setLeadCustomerId(firstCustomer.id);
                setEditingLeadId(null);
                setLeadScreen('form');
              } else {
                alert('Please add a customer first before creating leads.');
              }
            }}
            onEditLead={(leadId) => {
              const lead = state.leads.find(l => l.id === leadId);
              if (lead) {
                setLeadCustomerId(lead.customerId);
                setEditingLeadId(leadId);
                setLeadScreen('form');
              }
            }}
          />
        );
    }
  };

  const renderContent = () => {
    switch (activeScreen) {
      case 'customers':
        return renderCustomerScreen();
      case 'leads':
        return renderLeadScreen();
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Navigation
        activeScreen={activeScreen}
        onScreenChange={handleScreenChange}
      />
      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}