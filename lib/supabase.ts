import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Singleton instance for client-side
let supabaseClient: SupabaseClient | null = null

/**
 * Get or create the singleton Supabase client instance
 * This ensures only one instance exists across the entire application
 */
export const getSupabaseClient = (): SupabaseClient => {
  if (!supabaseClient) {
    supabaseClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    )
  }
  return supabaseClient
}

// Export for backward compatibility (but use getSupabaseClient instead)
export const createSupabaseClient = getSupabaseClient

// Server-side Supabase client (separate instance for server components)
// This client will automatically read cookies when used with cookies() from next/headers
export const createSupabaseServerClient = (): SupabaseClient => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  )
}
