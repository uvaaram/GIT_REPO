import { useState, useEffect } from 'react';

export default function TestResults() {
  const [testResults, setTestResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function runTests() {
      try {
        const response = await fetch('/api/test-crud');
        const results = await response.json();
        setTestResults(results);
      } catch (error) {
        console.error('Error running tests:', error);
        setTestResults({ error: error.message });
      } finally {
        setLoading(false);
      }
    }
    runTests();
  }, []);

  if (loading) return <div style={styles.container}>Running CRUD tests...</div>;

  if (!testResults) return <div style={styles.container}>No test results</div>;

  return (
    <div style={styles.container}>
      <h1>🧪 CRUD Test Results</h1>
      
      {testResults.error && (
        <div style={styles.error}>
          <h2>❌ Test Error</h2>
          <p>{testResults.error}</p>
        </div>
      )}

      {testResults.summary && (
        <div style={styles.summary}>
          <h2>📊 Summary</h2>
          <p><strong>Total Tests:</strong> {testResults.summary.total}</p>
          <p><strong>Successful:</strong> {testResults.summary.successful}</p>
          <p><strong>Failed:</strong> {testResults.summary.failed}</p>
          <p><strong>Success Rate:</strong> {testResults.summary.success_rate}</p>
          <p><strong>Status:</strong> {testResults.summary.overall_status}</p>
        </div>
      )}

      <div style={styles.config}>
        <h3>⚙️ Configuration</h3>
        <p><strong>Supabase Configured:</strong> {testResults.supabaseConfigured ? '✅ Yes' : '❌ No'}</p>
        <p><strong>Timestamp:</strong> {testResults.timestamp}</p>
      </div>

      <div style={styles.tests}>
        <h3>🔍 Test Details</h3>
        {Object.entries(testResults.tests || {}).map(([testName, result]) => (
          <div key={testName} style={result.success ? styles.testPass : styles.testFail}>
            <h4>{result.success ? '✅' : '❌'} {testName.replace(/_/g, ' ').toUpperCase()}</h4>
            {result.success ? (
              <div>
                <p>✓ Success</p>
                {result.message && <p><em>{result.message}</em></p>}
                {result.count !== undefined && <p>Count: {result.count}</p>}
                {result.data && (
                  <pre style={styles.data}>{JSON.stringify(result.data, null, 2)}</pre>
                )}
              </div>
            ) : (
              <div>
                <p>❌ Failed</p>
                <p style={styles.errorText}>{result.error}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={styles.actions}>
        <button onClick={() => window.location.reload()} style={styles.button}>
          🔄 Run Tests Again
        </button>
        <a href="/dashboards" style={styles.button}>
          🔑 Go to Dashboard
        </a>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem',
    fontFamily: 'system-ui, sans-serif'
  },
  summary: {
    background: '#f0f9ff',
    border: '1px solid #0ea5e9',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '1rem'
  },
  config: {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '1rem'
  },
  tests: {
    marginBottom: '2rem'
  },
  testPass: {
    background: '#f0fdf4',
    border: '1px solid #22c55e',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '1rem'
  },
  testFail: {
    background: '#fef2f2',
    border: '1px solid #ef4444',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '1rem'
  },
  error: {
    background: '#fef2f2',
    border: '1px solid #ef4444',
    borderRadius: '8px',
    padding: '1rem',
    marginBottom: '1rem'
  },
  errorText: {
    color: '#dc2626',
    fontWeight: 'bold'
  },
  data: {
    background: '#f1f5f9',
    padding: '0.5rem',
    borderRadius: '4px',
    fontSize: '0.875rem',
    overflow: 'auto'
  },
  actions: {
    display: 'flex',
    gap: '1rem'
  },
  button: {
    background: '#3b82f6',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    textDecoration: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem'
  }
}; 