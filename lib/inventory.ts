import { RealtimeChannel } from '@supabase/supabase-js';

import { createNoopRealtimeChannel, hasValidSupabaseConfig, supabase } from '@/lib/supabase';
import type { InventoryItem, VehicleMaintenanceItem } from '@/types/domain';

export async function fetchInventoryItems(familyCode: string): Promise<InventoryItem[]> {
  if (!hasValidSupabaseConfig) {
    return [];
  }

  const { data, error } = await supabase
    .from('inventory_items')
    .select('id, family_code, name, quantity, unit, low_stock_threshold, updated_at')
    .eq('family_code', familyCode)
    .order('name', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    ...(row as InventoryItem),
    quantity: Number((row as InventoryItem).quantity),
    low_stock_threshold: Number((row as InventoryItem).low_stock_threshold),
  }));
}

export async function upsertInventoryItem(input: {
  id?: string;
  familyCode: string;
  name: string;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
}) {
  if (!hasValidSupabaseConfig) {
    return;
  }

  const payload = {
    id: input.id,
    family_code: input.familyCode,
    name: input.name.trim(),
    quantity: input.quantity,
    unit: input.unit.trim(),
    low_stock_threshold: input.lowStockThreshold,
  };

  const { error } = await supabase.from('inventory_items').upsert(payload);
  if (error) throw error;
}

export function subscribeInventory(familyCode: string, onChange: () => void): RealtimeChannel {
  if (!hasValidSupabaseConfig) {
    return createNoopRealtimeChannel();
  }

  return supabase
    .channel(`inventory:${familyCode}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'inventory_items', filter: `family_code=eq.${familyCode}` },
      onChange,
    )
    .subscribe();
}

export async function fetchVehicleMaintenance(familyCode: string): Promise<VehicleMaintenanceItem[]> {
  if (!hasValidSupabaseConfig) {
    return [];
  }

  const { data, error } = await supabase
    .from('vehicle_maintenance')
    .select('id, family_code, title, due_date, notes')
    .eq('family_code', familyCode)
    .order('due_date', { ascending: true });

  if (error) throw error;
  return (data ?? []) as VehicleMaintenanceItem[];
}