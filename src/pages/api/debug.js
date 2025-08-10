import { getAllApiKeys, createApiKey } from '../../../lib/database';
import { isSupabaseConfigured } from '../../../lib/supabase';

export default async function handler(req, res) {
  try {
    const debug = {
      timestamp: new Date().toISOString(),
      supabaseConfigured: isSupabaseConfigured,
      method: req.method
    };

    if (req.method === 'GET') {
      // Test READ operation
      const keys = await getAllApiKeys();
      debug.getAllApiKeys = {
        success: true,
        count: keys.length,
        keys: keys.map(k => ({ id: k.id, name: k.name, permissions: k.permissions }))
      };
    }

    if (req.method === 'POST') {
      // Test CREATE operation
      const testData = {
        name: `Debug Test ${Date.now()}`,
        description: 'Test key for debugging',
        permissions: 'read'
      };
      
      const newKey = await createApiKey(testData);
      debug.createApiKey = {
        success: true,
        created: { id: newKey.id, name: newKey.name, key: newKey.key }
      };
    }

    res.status(200).json(debug);

  } catch (error) {
    res.status(500).json({
      error: 'Debug failed',
      message: error.message,
      stack: error.stack
    });
  }
} 