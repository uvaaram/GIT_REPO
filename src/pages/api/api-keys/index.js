import { getAllApiKeys, createApiKey } from '../../../../lib/database';
import { initializeDatabase } from '../../../../lib/init-database';

export default async function handler(req, res) {
  const { method } = req;

  try {
    switch (method) {
      case 'GET':
        // Initialize database if needed (only runs once)
        await initializeDatabase();
        
        // Return all API keys
        const apiKeys = await getAllApiKeys();
        res.status(200).json(apiKeys);
        break;

      case 'POST':
        // Create a new API key
        const { name, description, permissions, monthlyLimit } = req.body;

        // Validation
        if (!name || !name.trim()) {
          return res.status(400).json({ error: 'Name is required' });
        }

        if (!['read', 'write', 'admin'].includes(permissions)) {
          return res.status(400).json({ error: 'Invalid permissions' });
        }

        if (monthlyLimit !== undefined && (typeof monthlyLimit !== 'number' || monthlyLimit <= 0)) {
          return res.status(400).json({ error: 'Monthly limit must be a positive number' });
        }

        // Create new API key
        const newApiKey = await createApiKey({ name, description, permissions, monthlyLimit });
        res.status(201).json(newApiKey);
        break;

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).end(`Method ${method} Not Allowed`);
    }
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
} 