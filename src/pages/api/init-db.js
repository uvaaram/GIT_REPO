import { initializeDatabase } from '../../../lib/init-database';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    await initializeDatabase();
    res.status(200).json({ 
      success: true, 
      message: 'Database initialization completed. Check console for details.' 
    });
  } catch (error) {
    console.error('API Error during database initialization:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to initialize database',
      message: error.message 
    });
  }
} 