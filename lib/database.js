import { serverSupabase as supabase, isSupabaseConfigured, API_KEYS_TABLE } from './supabase'

// Fallback in-memory storage when Supabase is not configured
let fallbackApiKeys = [
  {
    id: "1",
    name: "Development Key",
    description: "API key for development environment",
    key: "dev_ak_1234567890abcdef",
    permissions: "read",
    monthlyLimit: 1000,
    createdAt: new Date("2024-01-15").toISOString(),
  },
  {
    id: "2", 
    name: "Production Key",
    description: "API key for production deployment",
    key: "admin_ak_fedcba0987654321",
    permissions: "admin",
    monthlyLimit: 5000,
    createdAt: new Date("2024-01-10").toISOString(),
  }
]

// Helper function to generate a random API key
function generateApiKey(permissions) {
  const prefix = permissions === 'admin' ? 'admin' : permissions === 'write' ? 'rw' : 'ro'
  const randomString = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  return `${prefix}_ak_${randomString}`
}

// Get all API keys
export async function getAllApiKeys() {
  // Use fallback data if Supabase is not configured
  if (!isSupabaseConfigured) {
    await new Promise(resolve => setTimeout(resolve, 100)) // Simulate async
    return [...fallbackApiKeys]
  }

  try {
    const { data, error } = await supabase
      .from(API_KEYS_TABLE)
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching API keys:', error)
      throw new Error(error.message)
    }

    // Transform database fields to match frontend expectations
    return data.map(key => ({
      id: key.id.toString(),
      name: key.name,
      description: key.description || '',
      key: key.api_key,
      permissions: key.permissions,
      monthlyLimit: key.monthly_limit,
      createdAt: key.created_at,
      updatedAt: key.updated_at
    }))
  } catch (error) {
    console.error('Error in getAllApiKeys:', error)
    throw error
  }
}

// Get API key by ID
export async function getApiKeyById(id) {
  if (!isSupabaseConfigured) {
    await new Promise(resolve => setTimeout(resolve, 50))
    return fallbackApiKeys.find(key => key.id === id) || null
  }

  try {
    // Convert id to integer for database query
    const numericId = parseInt(id, 10)
    if (isNaN(numericId)) {
      return null // Invalid ID format
    }

    const { data, error } = await supabase
      .from(API_KEYS_TABLE)
      .select('*')
      .eq('id', numericId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null // Not found
      }
      console.error('Error fetching API key:', error)
      throw new Error(error.message)
    }

    // Transform database fields to match frontend expectations
    return {
      id: data.id.toString(),
      name: data.name,
      description: data.description || '',
      key: data.api_key,
      permissions: data.permissions,
      monthlyLimit: data.monthly_limit,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  } catch (error) {
    console.error('Error in getApiKeyById:', error)
    throw error
  }
}

// Create new API key
export async function createApiKey(keyData) {
  if (!isSupabaseConfigured) {
    await new Promise(resolve => setTimeout(resolve, 100))
    
    const newApiKey = {
      id: (Math.max(...fallbackApiKeys.map(k => parseInt(k.id)), 0) + 1).toString(),
      name: keyData.name.trim(),
      description: keyData.description ? keyData.description.trim() : '',
      key: generateApiKey(keyData.permissions),
      permissions: keyData.permissions,
      monthlyLimit: keyData.monthlyLimit || 1000,
      createdAt: new Date().toISOString(),
    }
    
    fallbackApiKeys.push(newApiKey)
    return newApiKey
  }

  try {
    // Generate a unique API key (retry if there's a collision)
    let apiKey = generateApiKey(keyData.permissions)
    let retryCount = 0
    const maxRetries = 5

    while (retryCount < maxRetries) {
      const { data, error } = await supabase
        .from(API_KEYS_TABLE)
        .insert([
          {
            name: keyData.name.trim(),
            description: keyData.description ? keyData.description.trim() : null,
            api_key: apiKey,
            permissions: keyData.permissions,
            monthly_limit: keyData.monthlyLimit || 1000
          }
        ])
        .select()
        .single()

      if (!error) {
        // Success - transform and return
        return {
          id: data.id.toString(),
          name: data.name,
          description: data.description || '',
          key: data.api_key,
          permissions: data.permissions,
          monthlyLimit: data.monthly_limit,
          createdAt: data.created_at,
          updatedAt: data.updated_at
        }
      }

      // If it's a unique constraint violation on api_key, retry with new key
      if (error.code === '23505' && error.message.includes('api_key')) {
        retryCount++
        apiKey = generateApiKey(keyData.permissions)
        console.log(`API key collision, retrying (${retryCount}/${maxRetries})`)
        continue
      }

      // For any other error, throw it
      console.error('Error creating API key:', error)
      throw new Error(error.message)
    }

    // If we exhausted retries
    throw new Error('Failed to generate unique API key after multiple attempts')
  } catch (error) {
    console.error('Error in createApiKey:', error)
    throw error
  }
}

// Update API key
export async function updateApiKey(id, updateData) {
  if (!isSupabaseConfigured) {
    await new Promise(resolve => setTimeout(resolve, 100))
    
    const keyIndex = fallbackApiKeys.findIndex(key => key.id === id)
    if (keyIndex === -1) return null
    
    const currentKey = fallbackApiKeys[keyIndex]
    const updatedKey = {
      ...currentKey,
      name: updateData.name.trim(),
      description: updateData.description ? updateData.description.trim() : '',
      permissions: updateData.permissions,
      monthlyLimit: updateData.monthlyLimit !== undefined ? updateData.monthlyLimit : currentKey.monthlyLimit,
      // Generate new key if permissions changed
      key: updateData.permissions !== currentKey.permissions ? generateApiKey(updateData.permissions) : currentKey.key,
      updatedAt: new Date().toISOString(),
    }
    
    fallbackApiKeys[keyIndex] = updatedKey
    return updatedKey
  }

  try {
    // Convert id to integer for database query
    const numericId = parseInt(id, 10)
    if (isNaN(numericId)) {
      return null // Invalid ID format
    }

    // First, get the current key to check if permissions changed
    const { data: currentData, error: currentError } = await supabase
      .from(API_KEYS_TABLE)
      .select('*')
      .eq('id', numericId)
      .single()

    if (currentError || !currentData) {
      console.log(`No record found with ID ${numericId} (original: ${id})`)
      return null
    }

    const currentKey = {
      id: currentData.id.toString(),
      name: currentData.name,
      description: currentData.description || '',
      key: currentData.api_key,
      permissions: currentData.permissions,
      monthlyLimit: currentData.monthly_limit,
      createdAt: currentData.created_at,
      updatedAt: currentData.updated_at
    }

    // Prepare update object
    const updateObj = {
      name: updateData.name.trim(),
      description: updateData.description ? updateData.description.trim() : null,
      permissions: updateData.permissions,
      updated_at: new Date().toISOString()
    }

    // Add monthly limit if provided
    if (updateData.monthlyLimit !== undefined) {
      updateObj.monthly_limit = updateData.monthlyLimit;
    }

    // Generate new API key if permissions changed
    if (updateData.permissions !== currentKey.permissions) {
      updateObj.api_key = generateApiKey(updateData.permissions)
    }

    const { data, error } = await supabase
      .from(API_KEYS_TABLE)
      .update(updateObj)
      .eq('id', numericId)
      .select()

    if (error) {
      console.error('Error updating API key:', error)
      throw new Error(error.message)
    }

    // Check if any rows were updated
    if (!data || data.length === 0) {
      return null // Record not found
    }

    const updatedRecord = data[0]

    // Transform database fields to match frontend expectations
    return {
      id: updatedRecord.id.toString(),
      name: updatedRecord.name,
      description: updatedRecord.description || '',
      key: updatedRecord.api_key,
      permissions: updatedRecord.permissions,
      monthlyLimit: updatedRecord.monthly_limit,
      createdAt: updatedRecord.created_at,
      updatedAt: updatedRecord.updated_at
    }
  } catch (error) {
    console.error('Error in updateApiKey:', error)
    throw error
  }
}

// Validate API key - check if key exists in database
export async function validateApiKey(apiKey) {
  if (!isSupabaseConfigured) {
    await new Promise(resolve => setTimeout(resolve, 50))
    const foundKey = fallbackApiKeys.find(key => key.key === apiKey)
    if (foundKey) {
      return {
        isValid: true,
        keyInfo: {
          id: foundKey.id,
          name: foundKey.name,
          description: foundKey.description,
          permissions: foundKey.permissions,
          monthlyLimit: foundKey.monthlyLimit,
          createdAt: foundKey.createdAt
        }
      }
    }
    return { isValid: false }
  }

  try {
    const { data, error } = await supabase
      .from(API_KEYS_TABLE)
      .select('*')
      .eq('api_key', apiKey)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // Not found
        return { isValid: false }
      }
      console.error('Error validating API key:', error)
      throw new Error(error.message)
    }

    // Key found - return validation success with key info
    return {
      isValid: true,
      keyInfo: {
        id: data.id.toString(),
        name: data.name,
        description: data.description || '',
        permissions: data.permissions,
        monthlyLimit: data.monthly_limit,
        createdAt: data.created_at
      }
    }
  } catch (error) {
    console.error('Error in validateApiKey:', error)
    throw error
  }
}

// Delete API key
export async function deleteApiKey(id) {
  if (!isSupabaseConfigured) {
    await new Promise(resolve => setTimeout(resolve, 100))
    
    const keyIndex = fallbackApiKeys.findIndex(key => key.id === id)
    if (keyIndex === -1) return null
    
    const deletedKey = fallbackApiKeys.splice(keyIndex, 1)[0]
    return deletedKey
  }

  try {
    // Convert id to integer for database query
    const numericId = parseInt(id, 10)
    if (isNaN(numericId)) {
      return null // Invalid ID format
    }

    // First get the key to return it
    const { data: deleteData, error: deleteError } = await supabase
      .from(API_KEYS_TABLE)
      .select('*')
      .eq('id', numericId)
      .single()

    if (deleteError || !deleteData) {
      console.log(`No record found for deletion with ID ${numericId} (original: ${id})`)
      return null
    }

    const keyToDelete = {
      id: deleteData.id.toString(),
      name: deleteData.name,
      description: deleteData.description || '',
      key: deleteData.api_key,
      permissions: deleteData.permissions,
      monthlyLimit: deleteData.monthly_limit,
      createdAt: deleteData.created_at,
      updatedAt: deleteData.updated_at
    }

    const { error } = await supabase
      .from(API_KEYS_TABLE)
      .delete()
      .eq('id', numericId)

    if (error) {
      console.error('Error deleting API key:', error)
      throw new Error(error.message)
    }

    return keyToDelete
  } catch (error) {
    console.error('Error in deleteApiKey:', error)
    throw error
  }
} 