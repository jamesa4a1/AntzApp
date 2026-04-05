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
    <LinearGradient colors={['#FFF9F2', '#EDF6FF', '#F2FBF7']} className="flex-1">
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <Text className="mt-8 text-3xl text-[#18334C]" style={{ fontFamily: 'SoraBold' }}>
          Digital Safe
        </Text>
        <Text className="mt-1 text-sm text-[#55728C]" style={{ fontFamily: 'ManropeMedium' }}>
          Encrypted family records with emergency access controls
        </Text>

        <GlassCard className="mt-6">
          <Text className="text-base text-[#1A3550]" style={{ fontFamily: 'SoraSemiBold' }}>
            Protected Categories
          </Text>
          <Pressable
            onPress={pickAndUpload}
            disabled={uploading}
            className="mt-3 rounded-2xl bg-[#66D5C8] px-4 py-3 active:bg-[#54C9BB]">
            <Text className="text-center text-sm text-[#103B43]" style={{ fontFamily: 'ManropeBold' }}>
              {uploading ? 'Uploading...' : 'Upload Document'}
            </Text>
          </Pressable>
          <View className="mt-3 gap-2">
            {docs.map((doc) => (
              <View key={doc.id} className="rounded-2xl bg-[#F7FAFF] px-3 py-3">
                <Text className="text-sm text-[#1F3853]" style={{ fontFamily: 'ManropeBold' }}>
                  {doc.file_name}
                </Text>
                <Text className="mt-1 text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                  Category: {doc.category}
                </Text>
              </View>
            ))}
            {!docs.length ? (
              <Text className="text-xs text-slate-500" style={{ fontFamily: 'ManropeMedium' }}>
                No documents uploaded yet.
              </Text>
            ) : null}
          </View>
        </GlassCard>

        <GlassCard className="mt-4 border-rose-200 bg-rose-50">
          <Text className="text-base text-rose-700" style={{ fontFamily: 'SoraSemiBold' }}>
            Emergency View
          </Text>
          <Text className="mt-2 text-xs text-rose-700" style={{ fontFamily: 'ManropeMedium' }}>
            One-tap access mode for urgent document retrieval. Add biometric lock + trusted contact verification in the next phase.
          </Text>
        </GlassCard>
      </ScrollView>
    </LinearGradient>
  );
}