import { hasValidSupabaseConfig, supabase } from '@/lib/supabase';
import type { VaultDocument } from '@/types/domain';

export async function listVaultDocuments(familyCode: string): Promise<VaultDocument[]> {
  if (!hasValidSupabaseConfig) {
    return [];
  }

  const { data, error } = await supabase
    .from('vault_documents')
    .select('id, family_code, file_name, file_path, mime_type, category, created_at')
    .eq('family_code', familyCode)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as VaultDocument[];
}

export async function uploadVaultDocument(input: {
  familyCode: string;
  userId: string;
  fileUri: string;
  fileName: string;
  mimeType?: string;
  category: string;
}) {
  if (!hasValidSupabaseConfig) {
    return;
  }

  const safeName = input.fileName.replace(/[^a-zA-Z0-9_.-]/g, '_');
  const path = `${input.familyCode}/${input.userId}/${Date.now()}_${safeName}`;

  const response = await fetch(input.fileUri);
  const arrayBuffer = await response.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from('vault-docs')
    .upload(path, arrayBuffer, { contentType: input.mimeType || 'application/octet-stream', upsert: false });

  if (uploadError) throw uploadError;

  const { error: insertError } = await supabase.from('vault_documents').insert({
    family_code: input.familyCode,
    file_name: input.fileName,
    file_path: path,
    mime_type: input.mimeType ?? null,
    category: input.category,
  });

  if (insertError) throw insertError;
}