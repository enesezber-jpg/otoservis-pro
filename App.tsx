
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  Wrench,
  ClipboardList,
  PlusCircle,
  Search,
  Settings as SettingsIcon,
  Menu,
  X,
  User,
  LogOut
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import VehicleManagement from './components/VehicleManagement';
import ServiceRecords from './components/ServiceRecords';
import NewServiceForm from './components/NewServiceForm';
import Settings from './components/Settings';
import Login from './components/Login';
import { Vehicle, ServiceRecord, ServiceStatus, WorkshopSettings } from './types';

const SidebarItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link
    to={to}
    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${active ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
      }`}
  >
    <Icon size={20} />
    {label && <span className="font-medium">{label}</span>}
  </Link>
);

const AppContent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // States
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [settings, setSettings] = useState<WorkshopSettings>({
    workshopName: 'OtoServis Pro',
    masterName: 'Usta Ahmet',
    mechanics: ['Usta Ahmet', 'Usta Mehmet'],
    phone: '0212 000 00 00',
    address: 'Sanayi Mah. 123. Sok. No:1 İstanbul',
    email: 'servis@example.com',
    loginPin: '1234'
  });

  // Fetch data from API
  useEffect(() => {
    const authStatus = localStorage.getItem('oto_auth') || sessionStorage.getItem('oto_auth');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }

    const fetchData = async () => {
      console.log('Fetching data from server...');
      try {
        const response = await fetch('/otoservis-pro/api/data');
        if (response.ok) {
          const data = await response.json();
          console.log('Data fetched successfully:', data);
          setVehicles(data.vehicles || []);
          setServices(data.services || []);
          if (data.settings) setSettings(data.settings);
        } else {
          throw new Error('Server responded with ' + response.status);
        }
      } catch (err) {
        console.error('Failed to fetch data from server, falling back to local storage', err);
        const savedVehicles = localStorage.getItem('oto_vehicles');
        const savedServices = localStorage.getItem('oto_services');
        const savedSettings = localStorage.getItem('oto_settings');
        if (savedVehicles) try { setVehicles(JSON.parse(savedVehicles)); } catch (e) { }
        if (savedServices) try { setServices(JSON.parse(savedServices)); } catch (e) { }
        if (savedSettings) try { setSettings(JSON.parse(savedSettings)); } catch (e) { }
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Sync to server and localStorage
  useEffect(() => {
    if (isLoading) return; // Don't save while initially loading

    const saveData = async () => {
      const data = { vehicles, services, settings };

      // Save locally first as a quick backup
      localStorage.setItem('oto_vehicles', JSON.stringify(vehicles));
      localStorage.setItem('oto_services', JSON.stringify(services));
      localStorage.setItem('oto_settings', JSON.stringify(settings));

      try {
        console.log('Syncing data to server...');
        const response = await fetch('/otoservis-pro/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (response.ok) {
          console.log('Data synced successfully');
        } else {
          console.error('Server sync failed:', response.statusText);
        }
      } catch (err) {
        console.error('Failed to sync data to server', err);
      }
    };

    const timer = setTimeout(saveData, 1000); // Debounce saves
    return () => clearTimeout(timer);
  }, [vehicles, services, settings, isLoading]);

  const handleLogin = (remember: boolean) => {
    setIsAuthenticated(true);
    if (remember) {
      localStorage.setItem('oto_auth', 'true');
    } else {
      sessionStorage.setItem('oto_auth', 'true');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('oto_auth');
    sessionStorage.removeItem('oto_auth');
    setIsAuthenticated(false);
    navigate('/');
  };

  const addVehicle = (v: Vehicle) => {
    setVehicles(prev => {
      const exists = prev.find(existing => existing.plate.replace(/\s/g, '').toUpperCase() === v.plate.replace(/\s/g, '').toUpperCase());
      if (exists) return prev;
      return [...prev, v];
    });
  };

  const updateVehicle = (updatedVehicle: Vehicle) => {
    setVehicles(prev => prev.map(v => v.id === updatedVehicle.id ? updatedVehicle : v));
  };

  const deleteVehicle = (id: string) => {
    setVehicles(prev => prev.filter(v => String(v.id) !== String(id)));
    setServices(prev => prev.filter(s => String(s.vehicleId) !== String(id)));
  };

  const addService = (s: ServiceRecord) => setServices(prev => [s, ...prev]);

  const updateServiceStatus = (id: string, status: ServiceStatus) => {
    setServices(prev => prev.map(s => {
      if (s.id === id) {
        const isCompleted = status === ServiceStatus.COMPLETED || status === ServiceStatus.DELIVERED;
        const updates: Partial<ServiceRecord> = { status };

        if (isCompleted && !s.exitDate) {
          updates.exitDate = new Date().toISOString();
        } else if (!isCompleted && s.exitDate) {
          updates.exitDate = undefined;
        }

        return { ...s, ...updates };
      }
      return s;
    }));
  };

  const updateService = (updatedService: ServiceRecord) => {
    setServices(prev => prev.map(s => s.id === updatedService.id ? updatedService : s));
  };

  const deleteService = (id: string) => {
    setServices(prev => prev.filter(s => String(s.id) !== String(id)));
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigate(`/vehicles?search=${encodeURIComponent(globalSearch)}`);
      setGlobalSearch('');
    }
  };

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} correctPin={settings.loginPin} workshopName={settings.workshopName} />;
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden relative">
      {/* Sidebar Overlay for Mobile */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 lg:relative lg:translate-x-0 transform
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isSidebarOpen ? 'w-64' : 'w-20'}
        bg-gray-900 transition-all duration-300 flex flex-col shadow-2xl
      `}>
        <div className="p-4 lg:p-6 flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="bg-blue-600 p-2 rounded-lg shrink-0">
              <Wrench className="text-white" size={24} />
            </div>
            {isSidebarOpen && <h1 className="text-white font-bold text-lg lg:text-xl truncate">{settings.workshopName}</h1>}
          </div>
          {/* Close button for mobile */}
          <button
            className="lg:hidden p-2 -mr-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-all active:scale-95"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Menüyü Kapat"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-4 mt-6 space-y-2 overflow-y-auto">
          <SidebarItem to="/" icon={LayoutDashboard} label={isSidebarOpen ? "Panel" : ""} active={location.pathname === '/'} />
          <SidebarItem to="/vehicles" icon={Car} label={isSidebarOpen ? "Araçlar" : ""} active={location.pathname === '/vehicles'} />
          <SidebarItem to="/services" icon={ClipboardList} label={isSidebarOpen ? "Servis Kayıtları" : ""} active={location.pathname === '/services'} />
          <SidebarItem to="/new-service" icon={PlusCircle} label={isSidebarOpen ? "Yeni Kayıt" : ""} active={location.pathname === '/new-service'} />
          <SidebarItem to="/settings" icon={SettingsIcon} label={isSidebarOpen ? "Ayarlar" : ""} active={location.pathname === '/settings'} />
        </nav>

        <div className="p-4 border-t border-gray-800 space-y-2">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-medium">Çıkış Yap</span>}
          </button>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="hidden lg:flex w-full items-center space-x-3 px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            {isSidebarOpen && <span>Menüyü Kapat</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col w-full">
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10 shrink-0">
          <div className="flex items-center space-x-4">
            {/* Mobile Menu Toggle */}
            <button className="lg:hidden p-2 text-gray-600" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>

            <form onSubmit={handleGlobalSearch} className="hidden sm:flex items-center bg-gray-100 px-4 py-2 rounded-lg w-64 lg:w-96 border border-transparent focus-within:border-blue-300 focus-within:bg-white transition-all">
              <Search size={18} className="text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Hızlı plaka ara..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="bg-transparent border-none outline-none text-sm w-full"
              />
            </form>
          </div>

          <div className="flex items-center space-x-2 lg:space-x-4">
            <Link to="/settings" className="p-2 text-gray-400 hover:text-blue-600 hover:bg-gray-50 rounded-lg transition-all">
              <SettingsIcon size={20} />
            </Link>
            <div className="flex items-center space-x-2 border-l pl-2 lg:pl-4 border-gray-200">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 shadow-sm shrink-0">
                <User size={18} />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-gray-800 leading-none">{settings.masterName}</p>
                <p className="text-[10px] text-gray-400 mt-1 uppercase font-bold tracking-wider">İşletme Sahibi</p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard vehicles={vehicles} services={services} />} />
            <Route path="/vehicles" element={<VehicleManagement vehicles={vehicles} services={services} updateVehicle={updateVehicle} deleteVehicle={deleteVehicle} />} />
            <Route path="/services" element={<ServiceRecords services={services} vehicles={vehicles} updateStatus={updateServiceStatus} updateService={updateService} deleteService={deleteService} settings={settings} />} />
            <Route path="/new-service" element={<NewServiceForm vehicles={vehicles} addVehicle={addVehicle} addService={addService} mechanics={settings.mechanics} />} />
            <Route path="/settings" element={<Settings settings={settings} setSettings={setSettings} vehicles={vehicles} services={services} setVehicles={setVehicles} setServices={setServices} />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
