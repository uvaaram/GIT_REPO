import { serverSupabase as supabase, isSupabaseConfigured, API_KEYS_TABLE } from '../../../lib/supabase';

export default async function handler(req, res) {
  if (!isSupabaseConfigured) {
    return res.status(500).json({ error: 'Supabase not configured' });
  }

  try {
    const diagnosis = {
      timestamp: new Date().toISOString(),
      table_name: API_KEYS_TABLE,
      tests: {}
    };

    // Test 1: Check if table exists and get its structure
    console.log('🔍 Checking table structure...');
    try {
      const { data: tableInfo, error: tableError } = await supabase
        .from(API_KEYS_TABLE)
        .select('*')
        .limit(1);

      if (tableError) {
        diagnosis.tests.table_access = {
          success: false,
          error: tableError.message,
          code: tableError.code
        };
      } else {
        diagnosis.tests.table_access = {
          success: true,
          message: 'Table accessible',
          sample_count: tableInfo ? tableInfo.length : 0
        };
      }
    } catch (error) {
      diagnosis.tests.table_access = {
        success: false,
        error: error.message
      };
    }

    // Test 2: Get all records with their actual structure
    console.log('🔍 Getting all records...');
    try {
      const { data: allRecords, error: allError } = await supabase
        .from(API_KEYS_TABLE)
        .select('*');

      if (allError) {
        diagnosis.tests.get_all_records = {
          success: false,
          error: allError.message,
          code: allError.code
        };
      } else {
        diagnosis.tests.get_all_records = {
          success: true,
          count: allRecords.length,
          records: allRecords.map(record => ({
            id: record.id,
            id_type: typeof record.id,
            name: record.name,
            columns: Object.keys(record)
          }))
        };
      }
    } catch (error) {
      diagnosis.tests.get_all_records = {
        success: false,
        error: error.message
      };
    }

    // Test 3: Try querying by different ID formats
    if (diagnosis.tests.get_all_records?.success && diagnosis.tests.get_all_records.records?.length > 0) {
      const firstRecord = diagnosis.tests.get_all_records.records[0];
      const testId = firstRecord.id;
      
      console.log(`🔍 Testing queries for ID: ${testId} (type: ${typeof testId})`);
      
      // Test string ID
      try {
        const { data: stringResult, error: stringError } = await supabase
          .from(API_KEYS_TABLE)
          .select('*')
          .eq('id', String(testId))
          .single();

        diagnosis.tests.query_string_id = {
          success: !stringError,
          found: !!stringResult,
          error: stringError?.message,
          code: stringError?.code
        };
      } catch (error) {
        diagnosis.tests.query_string_id = {
          success: false,
          error: error.message
        };
      }

      // Test numeric ID
      try {
        const { data: numericResult, error: numericError } = await supabase
          .from(API_KEYS_TABLE)
          .select('*')
          .eq('id', Number(testId))
          .single();

        diagnosis.tests.query_numeric_id = {
          success: !numericError,
          found: !!numericResult,
          error: numericError?.message,
          code: numericError?.code
        };
      } catch (error) {
        diagnosis.tests.query_numeric_id = {
          success: false,
          error: error.message
        };
      }

      // Test update operation
      try {
        const { data: updateResult, error: updateError } = await supabase
          .from(API_KEYS_TABLE)
          .update({ updated_at: new Date().toISOString() })
          .eq('id', testId)
          .select();

        diagnosis.tests.update_test = {
          success: !updateError,
          updated_count: updateResult?.length || 0,
          error: updateError?.message,
          code: updateError?.code
        };
      } catch (error) {
        diagnosis.tests.update_test = {
          success: false,
          error: error.message
        };
      }
    }

    // Test 4: Check RLS policies
    console.log('🔍 Checking RLS policies...');
    try {
      const { data: policies, error: policyError } = await supabase
        .rpc('get_policies', { table_name: API_KEYS_TABLE })
        .single();

      diagnosis.tests.rls_policies = {
        success: !policyError,
        policies: policies,
        error: policyError?.message
      };
    } catch (error) {
      diagnosis.tests.rls_policies = {
        success: false,
        error: 'Cannot check RLS policies (expected if function not available)'
      };
    }

    console.log('🔍 Diagnosis completed:', diagnosis);
    res.status(200).json(diagnosis);

  } catch (error) {
    console.error('❌ Diagnosis failed:', error);
    res.status(500).json({
      error: 'Diagnosis failed',
      message: error.message,
      stack: error.stack
    });
  }
} 