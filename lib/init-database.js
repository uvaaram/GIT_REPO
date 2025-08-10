import { supabase, isSupabaseConfigured, API_KEYS_TABLE } from './supabase'

// Initialize database with sample data if empty
export async function initializeDatabase() {
  if (!isSupabaseConfigured) {
    console.log('Supabase not configured, skipping database initialization')
    return
  }

  try {
    // Check if we have any existing data
    const { data: existingData, error: fetchError } = await supabase
      .from(API_KEYS_TABLE)
      .select('id')
      .limit(1)

    if (fetchError) {
      console.error('Error checking existing data:', fetchError)
      return
    }

    // If we already have data, don't seed
    if (existingData && existingData.length > 0) {
      console.log('Database already has data, skipping initialization')
      return
    }

    // Seed the database with sample data
    const sampleData = [
      {
        name: 'Development Key',
        description: 'API key for development environment',
        api_key: 'dev_ak_1234567890abcdef',
        permissions: 'read'
      },
      {
        name: 'Production Key',
        description: 'API key for production deployment',
        api_key: 'admin_ak_fedcba0987654321',
        permissions: 'admin'
      }
    ]

    const { data, error } = await supabase
      .from(API_KEYS_TABLE)
      .insert(sampleData)
      .select()

    if (error) {
      console.error('Error seeding database:', error)
    } else {
      console.log('✅ Database initialized with sample data:', data.length, 'records created')
    }

  } catch (error) {
    console.error('Error initializing database:', error)
  }
} 