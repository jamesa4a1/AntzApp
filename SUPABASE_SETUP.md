# KinKeep Supabase Setup

1. Create a Supabase project.
2. In SQL Editor, run [supabase/schema.sql](supabase/schema.sql).
3. In Authentication settings, enable Email/Password sign-in.
4. Copy `.env.example` to `.env` and set:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_FAMILY_CODE` (shared private code used by your family)
   - `EXPO_PUBLIC_EAS_PROJECT_ID` (required for Expo push token generation)
5. Restart Expo after editing env variables.

## Push Broadcast Setup

1. Deploy the Edge Function:
   - `supabase functions deploy send-family-alert`
2. Set function secrets:
   - `supabase secrets set SUPABASE_URL=...`
   - `supabase secrets set SUPABASE_ANON_KEY=...`
   - `supabase secrets set SUPABASE_SERVICE_ROLE_KEY=...`
3. Ensure each family member signs in on their own device at least once so their `push_devices` token is registered.
4. Trigger a Check In or Panic event from Safety Hub to broadcast notifications to all family devices.

## Notes

- Vault uploads target the private bucket `vault-docs`.
- Family scoping is enforced by row-level policies and storage object prefix checks.
- Create at least one account via the app `Sign up` screen, then fill in inventory/maintenance rows from the app UI.
- Push notifications require physical devices (not iOS simulator/emulator-only workflows).
