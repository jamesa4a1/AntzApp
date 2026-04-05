import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import * as DocumentPicker from 'expo-document-picker';

import { GlassCard } from '@/components/ui/GlassCard';
import { listVaultDocuments, uploadVaultDocument } from '@/lib/vault';
import { useAuth } from '@/providers/AuthProvider';
import type { VaultDocument } from '@/types/domain';

export default function VaultScreen() {
  const { familyCode, user } = useAuth();
  const [docs, setDocs] = useState<VaultDocument[]>([]);
  const [uploading, setUploading] = useState(false);

  const loadDocs = useCallback(async () => {
    if (!familyCode) return;
    const rows = await listVaultDocuments(familyCode);
    setDocs(rows);
  }, [familyCode]);

  useEffect(() => {
    loadDocs().catch(() => undefined);
  }, [loadDocs]);

  const pickAndUpload = async () => {
    if (!familyCode || !user?.id) {
      Alert.alert('KinKeep', 'Sign in first to upload documents.');
      return;
    }

    const result = await DocumentPicker.getDocumentAsync({
      multiple: false,
      copyToCacheDirectory: true,
      type: ['application/pdf', 'image/*'],
    });

    if (result.canceled) return;
    const asset = result.assets[0];

    try {
      setUploading(true);
      await uploadVaultDocument({
        familyCode,
        userId: user.id,
        fileUri: asset.uri,
        fileName: asset.name,
        mimeType: asset.mimeType,
        category: 'general',
      });

      await loadDocs();
      Alert.alert('KinKeep', 'Document uploaded to secure vault.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed.';
      Alert.alert('KinKeep', message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <LinearGradient colors={['#020712', '#0F1A32']} className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <Text className="mt-8 text-3xl text-white" style={{ fontFamily: 'SoraBold' }}>
          Digital Safe
        </Text>
        <Text className="mt-1 text-sm text-cyan-100/80" style={{ fontFamily: 'ManropeMedium' }}>
          Encrypted family records with emergency access controls
        </Text>

        <GlassCard className="mt-6">
          <Text className="text-base text-cyan-50" style={{ fontFamily: 'SoraSemiBold' }}>
            Protected Categories
          </Text>
          <Pressable
            onPress={pickAndUpload}
            disabled={uploading}
            className="mt-3 rounded-2xl bg-cyan-200/85 px-4 py-3 active:bg-cyan-200/70">
            <Text className="text-center text-sm text-[#02253C]" style={{ fontFamily: 'ManropeBold' }}>
              {uploading ? 'Uploading...' : 'Upload Document'}
            </Text>
          </Pressable>
          <View className="mt-3 gap-2">
            {docs.map((doc) => (
              <View key={doc.id} className="rounded-2xl bg-white/10 px-3 py-3">
                <Text className="text-sm text-white" style={{ fontFamily: 'ManropeBold' }}>
                  {doc.file_name}
                </Text>
                <Text className="mt-1 text-xs text-slate-300" style={{ fontFamily: 'ManropeMedium' }}>
                  Category: {doc.category}
                </Text>
              </View>
            ))}
            {!docs.length ? (
              <Text className="text-xs text-slate-300" style={{ fontFamily: 'ManropeMedium' }}>
                No documents uploaded yet.
              </Text>
            ) : null}
          </View>
        </GlassCard>

        <GlassCard className="mt-4 border-rose-200/30 bg-rose-200/10">
          <Text className="text-base text-rose-50" style={{ fontFamily: 'SoraSemiBold' }}>
            Emergency View
          </Text>
          <Text className="mt-2 text-xs text-rose-100" style={{ fontFamily: 'ManropeMedium' }}>
            One-tap access mode for urgent document retrieval. Add biometric lock + trusted contact verification in the next phase.
          </Text>
        </GlassCard>
      </ScrollView>
    </LinearGradient>
  );
}