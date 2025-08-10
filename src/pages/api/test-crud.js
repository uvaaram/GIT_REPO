import { getAllApiKeys, getApiKeyById, createApiKey, updateApiKey, deleteApiKey } from '../../../lib/database';
import { initializeDatabase } from '../../../lib/init-database';
import { isSupabaseConfigured } from '../../../lib/supabase';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed. Use GET.' });
  }

  const testResults = {
    timestamp: new Date().toISOString(),
    supabaseConfigured: isSupabaseConfigured,
    tests: {}
  };

  try {
    console.log('🧪 Starting CRUD tests...');

    // Test 1: Initialize database
    console.log('1. Testing database initialization...');
    try {
      await initializeDatabase();
      testResults.tests.initialization = { success: true, message: 'Database initialized' };
    } catch (error) {
      testResults.tests.initialization = { success: false, error: error.message };
    }

    // Test 2: READ - Get all API keys
    console.log('2. Testing READ (getAllApiKeys)...');
    try {
      const allKeys = await getAllApiKeys();
      testResults.tests.read_all = { 
        success: true, 
        count: allKeys.length, 
        data: allKeys.map(k => ({ id: k.id, name: k.name }))
      };
    } catch (error) {
      testResults.tests.read_all = { success: false, error: error.message };
    }

    // Test 3: CREATE - Add new API key
    console.log('3. Testing CREATE (createApiKey)...');
    try {
      const testKeyData = {
        name: `Test Key ${Date.now()}`,
        description: 'Test key created by CRUD test',
        permissions: 'read'
      };
      const newKey = await createApiKey(testKeyData);
      testResults.tests.create = { 
        success: true, 
        createdId: newKey.id,
        data: { id: newKey.id, name: newKey.name, key: newKey.key }
      };
      
      // Store the created key ID for further tests
      testResults.testKeyId = newKey.id;
    } catch (error) {
      testResults.tests.create = { success: false, error: error.message };
    }

    // Test 4: READ by ID - Get specific API key
    if (testResults.testKeyId) {
      console.log('4. Testing READ by ID (getApiKeyById)...');
      try {
        const specificKey = await getApiKeyById(testResults.testKeyId);
        testResults.tests.read_by_id = { 
          success: true, 
          found: !!specificKey,
          data: specificKey ? { id: specificKey.id, name: specificKey.name } : null
        };
      } catch (error) {
        testResults.tests.read_by_id = { success: false, error: error.message };
      }

      // Test 5: UPDATE - Modify API key
      console.log('5. Testing UPDATE (updateApiKey)...');
      try {
        const updateData = {
          name: `Updated Test Key ${Date.now()}`,
          description: 'Updated description',
          permissions: 'write'
        };
        const updatedKey = await updateApiKey(testResults.testKeyId, updateData);
        testResults.tests.update = { 
          success: true, 
          updated: !!updatedKey,
          data: updatedKey ? { id: updatedKey.id, name: updatedKey.name, permissions: updatedKey.permissions } : null
        };
      } catch (error) {
        testResults.tests.update = { success: false, error: error.message };
      }

      // Test 6: DELETE - Remove API key
      console.log('6. Testing DELETE (deleteApiKey)...');
      try {
        const deletedKey = await deleteApiKey(testResults.testKeyId);
        testResults.tests.delete = { 
          success: true, 
          deleted: !!deletedKey,
          data: deletedKey ? { id: deletedKey.id, name: deletedKey.name } : null
        };
      } catch (error) {
        testResults.tests.delete = { success: false, error: error.message };
      }
    } else {
      testResults.tests.read_by_id = { success: false, error: 'No test key created for further testing' };
      testResults.tests.update = { success: false, error: 'No test key created for testing' };
      testResults.tests.delete = { success: false, error: 'No test key created for testing' };
    }

    // Test 7: Final READ to verify state
    console.log('7. Final READ test...');
    try {
      const finalKeys = await getAllApiKeys();
      testResults.tests.final_read = { 
        success: true, 
        count: finalKeys.length,
        data: finalKeys.map(k => ({ id: k.id, name: k.name }))
      };
    } catch (error) {
      testResults.tests.final_read = { success: false, error: error.message };
    }

    // Calculate overall success
    const allTests = Object.values(testResults.tests);
    const successfulTests = allTests.filter(test => test.success).length;
    const totalTests = allTests.length;
    
    testResults.summary = {
      total: totalTests,
      successful: successfulTests,
      failed: totalTests - successfulTests,
      success_rate: `${Math.round((successfulTests / totalTests) * 100)}%`,
      overall_status: successfulTests === totalTests ? 'ALL_PASS' : 'SOME_FAIL'
    };

    console.log('🧪 CRUD tests completed:', testResults.summary);

    res.status(200).json(testResults);

  } catch (error) {
    console.error('❌ CRUD test failed:', error);
    res.status(500).json({
      error: 'CRUD test failed',
      message: error.message,
      testResults
    });
  }
} 