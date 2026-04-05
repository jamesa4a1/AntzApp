export type Profile = {
  id: string;
  full_name: string | null;
  family_code: string;
  role: 'owner' | 'member';
};

export type InventoryItem = {
  id: string;
  family_code: string;
  name: string;
  quantity: number;
  unit: string;
  low_stock_threshold: number;
  updated_at: string;
};

export type VehicleMaintenanceItem = {
  id: string;
  family_code: string;
  title: string;
  due_date: string;
  notes: string | null;
};

export type VaultDocument = {
  id: string;
  family_code: string;
  file_name: string;
  file_path: string;
  mime_type: string | null;
  category: string;
  created_at: string;
};

export type SafetyEvent = {
  id: string;
  family_code: string;
  event_type: 'checkin' | 'panic' | 'watch_timeout';
  message: string;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

export type PushDispatchLog = {
  id: string;
  family_code: string;
  event_type: 'checkin' | 'panic' | 'watch_timeout';
  title: string;
  body: string;
  sent_count: number;
  success_count: number;
  failure_count: number;
  invalid_token_count: number;
  created_at: string;
};