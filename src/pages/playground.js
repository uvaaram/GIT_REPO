import Head from "next/head";
import { useState } from "react";
import Layout from "@/components/Layout";
import Header from "@/components/Header";
import styles from "@/styles/Dashboard.module.css";

export default function APIPlayground() {
  const [apiKey, setApiKey] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [error, setError] = useState("");

  const handleValidateKey = async () => {
    if (!apiKey.trim()) {
      setError("Please enter an API key");
      return;
    }

    setIsValidating(true);
    setError("");
    setValidationResult(null);

    try {
      const response = await fetch("/api/validate-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ apiKey: apiKey.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error) {
          setError(data.error);
        } else {
          setError("Failed to validate API key. Please try again.");
        }
        return;
      }

      if (data.isValid) {
        setValidationResult({
          isValid: true,
          message: data.message,
          keyInfo: {
            name: data.keyInfo.name,
            permissions: data.keyInfo.permissions,
            monthlyLimit: data.keyInfo.monthlyLimit,
            createdAt: new Date(data.keyInfo.createdAt).toLocaleDateString()
          }
        });
      } else {
        setValidationResult({
          isValid: false,
          message: data.message
        });
      }
    } catch (error) {
      console.error("Validation error:", error);
      setError("Failed to validate API key. Please try again.");
    } finally {
      setIsValidating(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleValidateKey();
    }
  };

  return (
    <>
      <Head>
        <title>API Playground - API Key Management</title>
        <meta name="description" content="Test and validate your API keys" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Layout>
        <div className={styles.dashboard}>
          <Header title="API Playground" breadcrumb="Pages / API Playground" />

          <div className={styles.apiKeysSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h3>API Key Validator</h3>
              </div>
              <p className={styles.sectionDescription}>
                Enter your API key below to validate its format and check its status.
              </p>
            </div>

            <div className={styles.playgroundContainer}>
              <div className={styles.formGroup}>
                <label htmlFor="apiKey" className={styles.formLabel}>
                  Enter API Key
                </label>
                <input
                  type="text"
                  id="apiKey"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Enter your API key here..."
                  className={styles.apiKeyInput}
                  disabled={isValidating}
                />
              </div>

              <button
                onClick={handleValidateKey}
                disabled={!apiKey.trim() || isValidating}
                className={styles.validateButton}
              >
                {isValidating ? "Validating..." : "Validate Key"}
              </button>

              {error && (
                <div className={styles.errorMessage}>
                  ❌ {error}
                </div>
              )}

              {validationResult && (
                <div className={`${styles.validationResult} ${
                  validationResult.isValid ? styles.validResult : styles.invalidResult
                }`}>
                  <div className={styles.resultIcon}>
                    {validationResult.isValid ? "✅" : "❌"}
                  </div>
                  <div className={styles.resultContent}>
                    <h4>{validationResult.isValid ? "Valid API Key" : "Invalid API Key"}</h4>
                    <p>{validationResult.message}</p>
                    
                    {validationResult.isValid && validationResult.keyInfo && (
                      <div className={styles.keyInfo}>
                        <div className={styles.keyInfoItem}>
                          <strong>Name:</strong> {validationResult.keyInfo.name}
                        </div>
                        <div className={styles.keyInfoItem}>
                          <strong>Permissions:</strong> {validationResult.keyInfo.permissions}
                        </div>
                        <div className={styles.keyInfoItem}>
                          <strong>Monthly Limit:</strong> {validationResult.keyInfo.monthlyLimit.toLocaleString()} requests
                        </div>
                        <div className={styles.keyInfoItem}>
                          <strong>Created:</strong> {validationResult.keyInfo.createdAt}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
} 