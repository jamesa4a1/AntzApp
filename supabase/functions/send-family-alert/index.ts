// @ts-nocheck
import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type RequestBody = {
  familyCode?: string;
  title?: string;
  body?: string;
  eventType?: 'checkin' | 'panic' | 'watch_timeout';
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return new Response(JSON.stringify({ error: 'Missing Supabase function environment variables.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized request.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const payload = (await req.json()) as RequestBody;

    if (!payload.familyCode || !payload.title || !payload.body) {
      return new Response(JSON.stringify({ error: 'familyCode, title, and body are required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('family_code')
      .eq('id', user.id)
      .single();

    if (profileError || !profile || profile.family_code !== payload.familyCode) {
      return new Response(JSON.stringify({ error: 'Family mismatch.' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: tokens, error: tokenError } = await adminClient
      .from('push_devices')
      .select('expo_push_token')
      .eq('family_code', payload.familyCode);

    if (tokenError) {
      return new Response(JSON.stringify({ error: tokenError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const pushTokens = [...new Set((tokens ?? []).map((t) => t.expo_push_token).filter(Boolean))];

    let successCount = 0;
    let failureCount = 0;
    const invalidTokens: string[] = [];
    const responseParts: unknown[] = [];

    if (!pushTokens.length) {
      await adminClient.from('push_dispatch_logs').insert({
        family_code: payload.familyCode,
        event_type: payload.eventType ?? 'checkin',
        title: payload.title,
        body: payload.body,
        sent_count: 0,
        success_count: 0,
        failure_count: 0,
        invalid_token_count: 0,
        invalid_tokens: [],
        response: { detail: 'No registered push tokens.' },
        created_by: user.id,
      });

      return new Response(JSON.stringify({ sent: 0, success: 0, failed: 0, invalidRemoved: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const chunks: unknown[][] = [];
    const chunkSize = 100;
    for (let i = 0; i < pushTokens.length; i += chunkSize) {
      chunks.push(pushTokens.slice(i, i + chunkSize));
    }

    for (const chunk of chunks) {
      const chunkTokens = chunk as string[];
      const messages = chunkTokens.map((to) => ({
        to,
        sound: 'default',
        title: payload.title,
        body: payload.body,
        data: { eventType: payload.eventType ?? null },
      }));

      const expoResponse = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messages),
      });

      const responseJson = await expoResponse.json();
      responseParts.push(responseJson);

      if (!expoResponse.ok || !Array.isArray(responseJson?.data)) {
        failureCount += chunkTokens.length;
        continue;
      }

      for (let i = 0; i < responseJson.data.length; i += 1) {
        const receipt = responseJson.data[i];
        const token = chunkTokens[i];

        if (receipt?.status === 'ok') {
          successCount += 1;
        } else {
          failureCount += 1;
          const errorCode = receipt?.details?.error;

          if (errorCode === 'DeviceNotRegistered') {
            invalidTokens.push(token);
          }
        }
      }
    }

    const uniqueInvalidTokens = [...new Set(invalidTokens)];

    if (uniqueInvalidTokens.length) {
      await adminClient
        .from('push_devices')
        .delete()
        .eq('family_code', payload.familyCode)
        .in('expo_push_token', uniqueInvalidTokens);
    }

    await adminClient.from('push_dispatch_logs').insert({
      family_code: payload.familyCode,
      event_type: payload.eventType ?? 'checkin',
      title: payload.title,
      body: payload.body,
      sent_count: pushTokens.length,
      success_count: successCount,
      failure_count: failureCount,
      invalid_token_count: uniqueInvalidTokens.length,
      invalid_tokens: uniqueInvalidTokens,
      response: responseParts,
      created_by: user.id,
    });

    return new Response(
      JSON.stringify({
        sent: pushTokens.length,
        success: successCount,
        failed: failureCount,
        invalidRemoved: uniqueInvalidTokens.length,
      }),
      {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error.';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});