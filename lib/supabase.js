import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Check if Supabase is configured
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey)

let supabase = null
let supabaseAdmin = null

if (isSupabaseConfigured) {
  // Client for frontend operations
  supabase = createClient(supabaseUrl, supabaseAnonKey)
  
  // Admin client for server-side operations (bypasses RLS)
  if (supabaseServiceKey) {
    supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
    console.log('✅ Supabase connected with admin privileges')
  } else {
    console.log('✅ Supabase connected (using anon key only)')
  }
} else {
  console.warn('⚠️ Supabase not configured - please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local')
}

// Export admin client for server-side operations, fallback to regular client
export { supabase, supabaseAdmin }
export const serverSupabase = supabaseAdmin || supabase

// Database table name
export const API_KEYS_TABLE = 'api_keys' 