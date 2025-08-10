import { serverSupabase as supabase, isSupabaseConfigured } from '../../../lib/supabase';

export default async function handler(req, res) {
  if (!isSupabaseConfigured) {
    return res.status(500).json({ error: 'Supabase not configured' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const results = [];

    // Drop existing policies first
    const dropPolicies = [
      'DROP POLICY IF EXISTS "Enable all operations for authenticated users" ON api_keys;',
      'DROP POLICY IF EXISTS "Enable read access for anon users" ON api_keys;',
      'DROP POLICY IF EXISTS "Enable all operations for service role" ON api_keys;',
      'DROP POLICY IF EXISTS "Enable all operations for anon users" ON api_keys;'
    ];

    for (const sql of dropPolicies) {
      try {
        const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
        if (error) {
          console.log(`Policy drop (expected): ${error.message}`);
        }
        results.push({ query: sql, success: !error, error: error?.message });
      } catch (err) {
        // Try direct query if RPC doesn't exist
        try {
          const { error } = await supabase.from('').select(sql);
          results.push({ query: sql, success: !error, error: error?.message });
        } catch (directErr) {
          results.push({ query: sql, success: false, error: directErr.message });
        }
      }
    }

    // Create new policies
    const createPolicies = [
      `CREATE POLICY "Enable all operations for service role" ON api_keys
         FOR ALL USING (auth.role() = 'service_role');`,
      
      `CREATE POLICY "Enable all operations for authenticated users" ON api_keys
         FOR ALL USING (auth.role() = 'authenticated');`,
      
      `CREATE POLICY "Enable all operations for anon users" ON api_keys
         FOR ALL USING (true);`
    ];

    for (const sql of createPolicies) {
      try {
        const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
        results.push({ 
          query: sql.substring(0, 100) + '...', 
          success: !error, 
          error: error?.message 
        });
      } catch (err) {
        results.push({ 
          query: sql.substring(0, 100) + '...', 
          success: false, 
          error: err.message 
        });
      }
    }

    // Test if policies are working
    try {
      const { data, error } = await supabase
        .from('api_keys')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', 1)
        .select();

      results.push({
        query: 'TEST UPDATE',
        success: !error && data && data.length > 0,
        updated_count: data?.length || 0,
        error: error?.message
      });
    } catch (err) {
      results.push({
        query: 'TEST UPDATE',
        success: false,
        error: err.message
      });
    }

    res.status(200).json({
      success: true,
      message: 'RLS policy update attempted',
      results,
      next_step: 'If RPC method failed, you need to run the SQL manually in Supabase dashboard'
    });

  } catch (error) {
    console.error('❌ RLS fix failed:', error);
    res.status(500).json({
      error: 'RLS fix failed',
      message: error.message,
      manual_sql: `
-- Run this SQL in your Supabase SQL editor:

-- Drop existing policies
DROP POLICY IF EXISTS "Enable all operations for authenticated users" ON api_keys;
DROP POLICY IF EXISTS "Enable read access for anon users" ON api_keys;
DROP POLICY IF EXISTS "Enable all operations for service role" ON api_keys;
DROP POLICY IF EXISTS "Enable all operations for anon users" ON api_keys;

-- Create new policies
CREATE POLICY "Enable all operations for service role" ON api_keys
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Enable all operations for authenticated users" ON api_keys
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Enable all operations for anon users" ON api_keys
  FOR ALL USING (true);
      `
    });
  }
} 