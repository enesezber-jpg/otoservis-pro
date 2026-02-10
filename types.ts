
export enum ServiceStatus {
  PENDING = 'Beklemede',
  IN_PROGRESS = 'Tamirde',
  COMPLETED = 'Tamamlandı',
  DELIVERED = 'Teslim Edildi'
}

export interface Part {
  id: string;
  name: string;
  price: number;
}

export interface Attachment {
  id: string;
  type: 'image' | 'document';
  url: string; // Base64 string
  name: string;
  date: string;
}

export interface ServiceRecord {
  id: string;
  vehicleId: string;
  mechanicName: string; // Hangi usta ilgilendi
  entryDate: string;
  exitDate?: string;
  complaint: string;
  diagnosis: string;
  status: ServiceStatus;
  parts: Part[];
  laborCost: number;
  totalCost: number;
  attachments?: Attachment[]; // Yeni eklenen alan
}

export interface Vehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
}

export interface WorkshopSettings {
  workshopName: string;
  masterName: string;
  mechanics: string[]; // Kayıtlı ustaların listesi
  phone: string;
  address: string;
  email: string;
  loginPin: string;
}

export interface DashboardStats {
  activeServices: number;
  completedToday: number;
  totalRevenue: number;
  pendingPickup: number;
}
