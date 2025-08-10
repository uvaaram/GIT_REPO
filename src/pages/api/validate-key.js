import { validateApiKey } from '../../../lib/database';

export default async function handler(req, res) {
  const { method } = req;

  if (method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${method} Not Allowed`);
  }

  try {
    const { apiKey } = req.body;

    // Validation
    if (!apiKey || !apiKey.trim()) {
      return res.status(400).json({ 
        error: 'API key is required',
        isValid: false 
      });
    }

    // Validate the API key against the database
    const validationResult = await validateApiKey(apiKey.trim());
    
    if (validationResult.isValid) {
      return res.status(200).json({
        isValid: true,
        message: 'API key is valid!',
        keyInfo: {
          name: validationResult.keyInfo.name,
          permissions: validationResult.keyInfo.permissions,
          monthlyLimit: validationResult.keyInfo.monthlyLimit,
          createdAt: validationResult.keyInfo.createdAt
        }
      });
    } else {
      return res.status(200).json({
        isValid: false,
        message: 'Invalid API key. The key was not found in our database.'
      });
    }
  } catch (error) {
    console.error('API Validation Error:', error);
    res.status(500).json({ 
      error: 'Internal server error while validating API key',
      message: error.message,
      isValid: false
    });
  }
} 