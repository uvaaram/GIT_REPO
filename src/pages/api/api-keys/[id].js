import { getApiKeyById, updateApiKey, deleteApiKey } from '../../../../lib/database';

export default async function handler(req, res) {
  const { method, query } = req;
  const { id } = query;

  try {
    switch (method) {
      case 'GET':
        // Get a specific API key
        const apiKey = await getApiKeyById(id);
        if (!apiKey) {
          return res.status(404).json({ error: 'API key not found' });
        }
        res.status(200).json(apiKey);
        break;

      case 'PUT':
        // Update an API key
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

        // Update the API key
        const updatedKey = await updateApiKey(id, { name, description, permissions, monthlyLimit });
        if (!updatedKey) {
          return res.status(404).json({ error: 'API key not found' });
        }

        res.status(200).json(updatedKey);
        break;

      case 'DELETE':
        // Delete an API key
        const deletedKey = await deleteApiKey(id);
        if (!deletedKey) {
          return res.status(404).json({ error: 'API key not found' });
        }

        res.status(200).json({ message: 'API key deleted successfully', deletedKey });
        break;

      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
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