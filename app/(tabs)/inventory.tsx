import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { GlassCard } from '@/components/ui/GlassCard';
import { fetchInventoryItems, fetchVehicleMaintenance, subscribeInventory, upsertInventoryItem } from '@/lib/inventory';
import { sendLocalAlert } from '@/lib/notifications';
import { useAuth } from '@/providers/AuthProvider';
import type { InventoryItem, VehicleMaintenanceItem } from '@/types/domain';

export default function InventoryScreen() {
  const { familyCode } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [maintenance, setMaintenance] = useState<VehicleMaintenanceItem[]>([]);
  const [draftName, setDraftName] = useState('');
  const [draftQty, setDraftQty] = useState('1');
  const [lowStockKey, setLowStockKey] = useState('');

  const loadData = useCallback(async () => {
    if (!familyCode) return;

    const [inventoryRows, maintenanceRows] = await Promise.all([
      fetchInventoryItems(familyCode),
      fetchVehicleMaintenance(familyCode),
    ]);

    setItems(inventoryRows);
    setMaintenance(maintenanceRows);
  }, [familyCode]);

  useEffect(() => {
    loadData().catch(() => undefined);
  }, [loadData]);

  useEffect(() => {
    if (!familyCode) return;

    const channel = subscribeInventory(familyCode, () => {
      loadData().catch(() => undefined);
    });

    return () => {
      channel.unsubscribe();
    };
  }, [familyCode, loadData]);

  const lowStockItems = useMemo(
    () => items.filter((item) => item.quantity <= item.low_stock_threshold),
    [items],
  );

  useEffect(() => {
    const nextKey = lowStockItems.map((item) => item.id).join(',');
    if (!nextKey || nextKey === lowStockKey) return;

    setLowStockKey(nextKey);
    sendLocalAlert('KinKeep low stock warning', `${lowStockItems.length} item(s) need replenishment.`).catch(
      () => undefined,
    );
  }, [lowStockItems, lowStockKey]);

  const addQuickItem = async () => {
    if (!familyCode) return;
    if (!draftName.trim()) {
      Alert.alert('KinKeep', 'Enter an item name first.');
      return;
    }

    const qtyValue = Number(draftQty);
    if (Number.isNaN(qtyValue)) {
      Alert.alert('KinKeep', 'Quantity must be a number.');
      return;
    }

    try {
      await upsertInventoryItem({
        familyCode,
        name: draftName,
        quantity: qtyValue,
        unit: 'pcs',
        lowStockThreshold: 2,
      });

      setDraftName('');
      setDraftQty('1');
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not save item.';
      Alert.alert('KinKeep', message);
    }
  };

  return (
    <LinearGradient colors={['#030B1A', '#0A1D36']} className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <Text className="mt-8 text-3xl text-white" style={{ fontFamily: 'SoraBold' }}>
          Resource Engine
        </Text>
        <Text className="mt-1 text-sm text-cyan-100/80" style={{ fontFamily: 'ManropeMedium' }}>
          Groceries + Multicab tracker in one place
        </Text>

        {lowStockItems.length ? (
          <GlassCard className="mt-4 border-amber-200/40 bg-amber-300/15">
            <Text className="text-xs text-amber-50" style={{ fontFamily: 'ManropeBold' }}>
              Low stock alert: {lowStockItems.map((item) => item.name).join(', ')}
            </Text>
          </GlassCard>
        ) : null}

        <GlassCard className="mt-6">
          <Text className="text-base text-cyan-50" style={{ fontFamily: 'SoraSemiBold' }}>
            Grocery Inventory
          </Text>
          <View className="mt-3 flex-row gap-2">
            <TextInput
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Add item"
              placeholderTextColor="rgba(224,242,254,0.45)"
              className="flex-1 rounded-2xl border border-white/20 bg-white/5 px-3 py-2 text-white"
              style={{ fontFamily: 'ManropeMedium' }}
            />
            <TextInput
              value={draftQty}
              onChangeText={setDraftQty}
              keyboardType="numeric"
              placeholder="Qty"
              placeholderTextColor="rgba(224,242,254,0.45)"
              className="w-16 rounded-2xl border border-white/20 bg-white/5 px-3 py-2 text-center text-white"
              style={{ fontFamily: 'ManropeMedium' }}
            />
            <Pressable onPress={addQuickItem} className="rounded-2xl bg-cyan-200/85 px-3 py-2">
              <Text className="text-xs text-[#02253C]" style={{ fontFamily: 'ManropeBold' }}>
                Save
              </Text>
            </Pressable>
          </View>
          <View className="mt-3 gap-2">
            {items.map((row) => {
              const isLow = row.quantity <= row.low_stock_threshold;
              const isCritical = row.quantity <= Math.max(1, row.low_stock_threshold / 2);

              return (
                <View key={row.id} className="flex-row items-center justify-between rounded-2xl bg-white/10 px-3 py-2">
                <Text className="text-sm text-white" style={{ fontFamily: 'ManropeBold' }}>
                  {row.name}
                </Text>
                <Text
                  className={`rounded-xl px-2 py-1 text-xs ${
                    isCritical
                      ? 'bg-rose-300/20 text-rose-100'
                      : isLow
                        ? 'bg-amber-300/20 text-amber-100'
                        : 'bg-emerald-300/20 text-emerald-100'
                  }`}
                  style={{ fontFamily: 'ManropeMedium' }}>
                  {row.quantity} {row.unit}
                </Text>
              </View>
              );
            })}
            {!items.length ? (
              <Text className="text-xs text-slate-300" style={{ fontFamily: 'ManropeMedium' }}>
                No inventory rows yet. Add your first item above.
              </Text>
            ) : null}
          </View>
        </GlassCard>

        <GlassCard className="mt-4">
          <Text className="text-base text-cyan-50" style={{ fontFamily: 'SoraSemiBold' }}>
            Multicab Maintenance
          </Text>
          <View className="mt-3 gap-2">
            {maintenance.map((entry) => (
              <View key={entry.id} className="rounded-2xl bg-white/10 px-3 py-3">
                <Text className="text-xs text-slate-200" style={{ fontFamily: 'ManropeMedium' }}>
                  {entry.title}
                </Text>
                <Text className="mt-1 text-sm text-white" style={{ fontFamily: 'ManropeBold' }}>
                  Due on {entry.due_date}
                </Text>
              </View>
            ))}
            {!maintenance.length ? (
              <Text className="text-xs text-slate-300" style={{ fontFamily: 'ManropeMedium' }}>
                Add rows in vehicle_maintenance to track registration and oil-change dates.
              </Text>
            ) : null}
          </View>
        </GlassCard>
      </ScrollView>
    </LinearGradient>
  );
}