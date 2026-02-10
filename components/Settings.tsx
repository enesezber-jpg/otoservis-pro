
import React, { useRef, useState } from 'react';
import { WorkshopSettings } from '../types';
import {
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Save,
  Trash2,
  AlertTriangle,
  Info,
  Download,
  Upload,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  Users,
  Plus,
  X
} from 'lucide-react';

interface Props {
  settings: WorkshopSettings;
  setSettings: (s: WorkshopSettings) => void;
  vehicles: any[];
  services: any[];
  setVehicles: (v: any[]) => void;
  setServices: (s: any[]) => void;
}

const Settings: React.FC<Props> = ({ settings, setSettings, vehicles, services, setVehicles, setServices }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPin, setShowPin] = useState(false);
  const [newMechanic, setNewMechanic] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings({ ...settings, [name]: value });
  };

  const handleAddMechanic = () => {
    if (newMechanic.trim()) {
      setSettings({ ...settings, mechanics: [...settings.mechanics, newMechanic.trim()] });
      setNewMechanic('');
    }
  };

  const handleRemoveMechanic = (index: number) => {
    const updated = settings.mechanics.filter((_, i) => i !== index);
    setSettings({ ...settings, mechanics: updated });
  };

  const handleReset = () => {
    if (window.confirm('TÜM verileri (araçlar, servisler ve ayarlar) kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz!')) {
      setVehicles([]);
      setServices([]);
      setSettings({
        workshopName: 'OtoServis Pro',
        masterName: 'Usta Ahmet',
        mechanics: ['Usta Ahmet', 'Usta Mehmet'],
        phone: '0212 000 00 00',
        address: 'Sanayi Mah. 123. Sok. No:1 İstanbul',
        email: 'servis@example.com',
        loginPin: '1234'
      });
      localStorage.clear();
      // setTimeout to allow the sync effect to run before reload if needed, 
      // but actually we don't even need reload if we update states.
      alert('Tüm veriler sıfırlandı.');
    }
  };

  const exportData = () => {
    const data = {
      vehicles: vehicles,
      services: services,
      settings: settings
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oto_servis_yedek_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.vehicles && data.services && data.settings) {
          if (window.confirm('Mevcut verilerinizin üzerine bu yedek yüklenecektir. Devam edilsin mi?')) {
            setVehicles(data.vehicles);
            setServices(data.services);
            setSettings(data.settings);
            alert('Veriler başarıyla yüklendi.');
          }
        } else {
          alert('Geçersiz yedek dosyası formatı!');
        }
      } catch (err) {
        alert('Dosya okunurken hata oluştu!');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Ayarlar ve İşletme Profili</h2>
          <p className="text-gray-500 text-sm">Servis bilgilerini ve uygulama tercihlerini yönetin.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 lg:p-8 space-y-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Building2 size={20} className="text-blue-600" />
              İşletme Bilgileri
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Servis / İşletme Adı</label>
                <input
                  type="text"
                  name="workshopName"
                  value={settings.workshopName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-semibold transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">İşletme Sahibi</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    name="masterName"
                    value={settings.masterName}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-semibold transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100">
              <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                <Users size={16} className="text-blue-600" />
                Çalışan Ustalar Listesi
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Yeni Usta Adı"
                  className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={newMechanic}
                  onChange={e => setNewMechanic(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddMechanic()}
                />
                <button
                  onClick={handleAddMechanic}
                  className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {settings.mechanics.map((m, idx) => (
                  <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl border border-blue-100 font-bold text-xs group">
                    {m}
                    <button onClick={() => handleRemoveMechanic(idx)} className="text-blue-300 hover:text-red-500 transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Telefon Numarası</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    name="phone"
                    value={settings.phone}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">E-posta (İşletme)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    name="email"
                    value={settings.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Adres</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-4 text-gray-400" size={18} />
                <textarea
                  name="address"
                  rows={3}
                  value={settings.address}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                ></textarea>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 lg:p-8 space-y-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Lock size={20} className="text-blue-600" />
              Sistem Güvenliği
            </h3>

            <div className="max-w-xs space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Giriş PIN Kodu</label>
              <div className="relative">
                <input
                  type={showPin ? "text" : "password"}
                  name="loginPin"
                  maxLength={6}
                  value={settings.loginPin}
                  onChange={(e) => handleChange({ ...e, target: { ...e.target, name: 'loginPin', value: e.target.value.replace(/\D/g, '') } as any })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold tracking-widest transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors"
                >
                  {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="text-[10px] text-gray-400 mt-2 italic">Giriş ekranında sorulacak 4-6 haneli sayısal kod.</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 lg:p-8">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6">
              <Save size={20} className="text-indigo-600" />
              Veri Yedekleme
            </h3>

            <div className="space-y-4">
              <p className="text-xs text-gray-500 leading-relaxed">
                Tüm servis kayıtlarınızı ve araç listenizi güvenli bir JSON dosyası olarak bilgisayarınıza indirebilirsiniz.
              </p>

              <div className="flex flex-col gap-2">
                <button
                  onClick={exportData}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl font-bold text-sm transition-all"
                >
                  <Download size={18} />
                  Verileri Dışa Aktar
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl font-bold text-sm transition-all"
                >
                  <Upload size={18} />
                  Yedekten Geri Yükle
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept=".json"
                  onChange={importData}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 lg:p-8">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6">
              <AlertTriangle size={20} className="text-red-500" />
              Sistem ve Güvenlik
            </h3>

            <div className="space-y-4">
              <p className="text-xs text-gray-500 leading-relaxed">
                Uygulama verileri tarayıcınızın yerel hafızasında tutulmaktadır.
              </p>

              <div className="pt-4 border-t border-gray-100">
                <button
                  onClick={handleReset}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-xl font-bold text-sm transition-all group"
                >
                  <Trash2 size={18} />
                  Tüm Sistemi Sıfırla
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
