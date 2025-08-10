import Head from "next/head";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Layout from "@/components/Layout";
import Header from "@/components/Header";
import styles from "@/styles/Dashboard.module.css";

export default function Dashboard() {
  const router = useRouter();
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    permissions: "read",
    monthlyLimit: 1000
  });

  // Fetch API keys on component mount
  useEffect(() => {
    fetchApiKeys();
  }, []);

  const fetchApiKeys = async () => {
    try {
      const response = await fetch("/api/api-keys");
      if (response.ok) {
        const data = await response.json();
        setApiKeys(data);
      }
    } catch (error) {
      console.error("Error fetching API keys:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.name.trim()) return;
    
    try {
      const response = await fetch("/api/api-keys", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newKey = await response.json();
        setApiKeys([...apiKeys, newKey]);
        setFormData({ name: "", description: "", permissions: "read", monthlyLimit: 1000 });
        setShowCreateForm(false);
      }
    } catch (error) {
      console.error("Error creating API key:", error);
    }
  };

  const handleEdit = async () => {
    if (!formData.name.trim()) return;
    
    try {
      const response = await fetch(`/api/api-keys/${editingKey.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        const updatedKey = await response.json();
        setApiKeys(apiKeys.map(key => key.id === editingKey.id ? updatedKey : key));
        setEditingKey(null);
        setFormData({ name: "", description: "", permissions: "read", monthlyLimit: 1000 });
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error || 'Failed to update API key'}`);
      }
    } catch (error) {
      console.error("Error updating API key:", error);
      alert('Failed to update API key. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this API key? This action cannot be undone.")) {
      try {
        const response = await fetch(`/api/api-keys/${id}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setApiKeys(apiKeys.filter(key => key.id !== id));
          // If we were editing this key, exit edit mode
          if (editingKey && editingKey.id === id) {
            setEditingKey(null);
            setFormData({ name: "", description: "", permissions: "read", monthlyLimit: 1000 });
          }
        } else {
          const errorData = await response.json();
          alert(`Error: ${errorData.error || 'Failed to delete API key'}`);
        }
      } catch (error) {
        console.error("Error deleting API key:", error);
        alert('Failed to delete API key. Please try again.');
      }
    }
  };

  const startEdit = (key) => {
    setEditingKey(key);
    setFormData({
      name: key.name,
      description: key.description || "",
      permissions: key.permissions,
      monthlyLimit: key.monthlyLimit || 1000
    });
    setShowCreateForm(false);
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setFormData({ name: "", description: "", permissions: "read", monthlyLimit: 1000 });
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("API key copied to clipboard!");
  };

  const maskApiKey = (key) => {
    if (key.length <= 8) return key;
    return key.substring(0, 4) + '•'.repeat(key.length - 8) + key.substring(key.length - 4);
  };

  return (
    <>
      <Head>
        <title>API Key Management</title>
        <meta name="description" content="Manage your API keys" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Layout>
        <div className={styles.dashboard}>
          <Header title="Overview" breadcrumb="Pages / Overview" />

          {/* Usage Card */}
          <div className={styles.usageCard}>
            <div className={styles.usageHeader}>
              <div>
                <span className={styles.planLabel}>CURRENT PLAN</span>
                <h2>Developer</h2>
              </div>
              <button className={styles.managePlanBtn}>📋 Manage Plan</button>
            </div>
            <div className={styles.apiLimit}>
              <div className={styles.limitHeader}>
                <span>API Limit</span>
                <span>ℹ️</span>
              </div>
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{width: '24%'}}></div>
              </div>
              <span className={styles.limitText}>24/1,000 Requests</span>
            </div>
          </div>

          {/* API Keys Section */}
          <div className={styles.apiKeysSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h3>API Keys</h3>
                <button 
                  className={styles.addButton}
                  onClick={() => {
                    setShowCreateForm(true);
                    setEditingKey(null);
                    setFormData({ name: "", description: "", permissions: "read", monthlyLimit: 1000 });
                  }}
                >
                  +
                </button>
              </div>
              <p className={styles.sectionDescription}>
                The key is used to authenticate your requests to the Research API. 
                To learn more, see the <a href="#" className={styles.link}>documentation</a> page.
              </p>
            </div>



            {/* Create API Key Modal */}
            {showCreateForm && (
              <div 
                className={styles.modalOverlay}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowCreateForm(false);
                    setFormData({ name: "", description: "", permissions: "read", monthlyLimit: 1000 });
                  }
                }}
              >
                <div className={styles.modal}>
                  <div className={styles.modalHeader}>
                    <h3>Create a new API key</h3>
                    <button 
                      className={styles.closeButton}
                      onClick={() => {
                        setShowCreateForm(false);
                        setFormData({ name: "", description: "", permissions: "read", monthlyLimit: 1000 });
                      }}
                    >
                      ×
                    </button>
                  </div>
                  
                  <div className={styles.modalBody}>
                    <p className={styles.modalDescription}>
                      Enter a name and limit for the new API key.
                    </p>
                    
                    <div className={styles.modalFormGroup}>
                      <label htmlFor="keyName">
                        Key Name - <span className={styles.labelSubtext}>A unique name to identify this key</span>
                      </label>
                      <input
                        type="text"
                        id="keyName"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Key Name"
                        className={styles.modalInput}
                        autoFocus
                      />
                    </div>
                    
                    <div className={styles.modalFormGroup}>
                      <label htmlFor="keyDescription">
                        Description - <span className={styles.labelSubtext}>Optional description for this key</span>
                      </label>
                      <textarea
                        id="keyDescription"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Enter a description for this API key (optional)"
                        className={styles.modalTextarea}
                        rows={3}
                      />
                    </div>
                    
                    <div className={styles.modalFormGroup}>
                      <label htmlFor="monthlyLimit">
                        Limit monthly usage*
                      </label>
                      <input
                        type="number"
                        id="monthlyLimit"
                        value={formData.monthlyLimit}
                        onChange={(e) => setFormData({ ...formData, monthlyLimit: parseInt(e.target.value) || 0 })}
                        placeholder="1000"
                        className={styles.modalInput}
                        min="0"
                      />
                      <small className={styles.limitNote}>
                        * If the combined usage of all your keys exceeds your plan's limit, all requests will be rejected.
                      </small>
                    </div>
                  </div>
                  
                  <div className={styles.modalFooter}>
                    <button 
                      className={styles.createButton}
                      onClick={handleCreate}
                      disabled={!formData.name.trim()}
                    >
                      Create
                    </button>
                    <button 
                      className={styles.cancelButton}
                      onClick={() => {
                        setShowCreateForm(false);
                        setFormData({ name: "", description: "", permissions: "read", monthlyLimit: 1000 });
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* API Keys Table */}
            {loading ? (
              <div className={styles.loading}>Loading API keys...</div>
            ) : apiKeys.length === 0 ? (
              <div className={styles.empty}>
                <p>No API keys found. Create your first one!</p>
              </div>
            ) : (
              <div className={styles.tableContainer}>
                <table className={styles.apiTable}>
                  <thead>
                    <tr>
                      <th>NAME</th>
                      <th>USAGE</th>
                      <th>KEY</th>
                      <th>OPTIONS</th>
                    </tr>
                  </thead>
                  <tbody>

                    {apiKeys.map((key) => (
                      <tr key={key.id}>
                        {editingKey && editingKey.id === key.id ? (
                          // Edit mode row
                          <>
                            <td className={styles.nameCell}>
                              <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={styles.inlineInput}
                                autoFocus
                              />
                              <input
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Enter description (optional)"
                                className={styles.inlineInput}
                              />
                            </td>
                            <td className={styles.usageCell}>
                              {Math.floor(Math.random() * 100)}
                            </td>
                            <td className={styles.keyCell}>
                              <select
                                value={formData.permissions}
                                onChange={(e) => setFormData({ ...formData, permissions: e.target.value })}
                                className={styles.inlineSelect}
                              >
                                <option value="read">Read Only</option>
                                <option value="write">Read & Write</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td className={styles.optionsCell}>
                              <button 
                                className={styles.iconButton}
                                title="Save"
                                onClick={handleEdit}
                                disabled={!formData.name.trim()}
                              >
                                ✅
                              </button>
                              <button 
                                className={styles.iconButton}
                                title="Cancel"
                                onClick={cancelEdit}
                              >
                                ❌
                              </button>
                            </td>
                          </>
                        ) : (
                          // Normal display row
                          <>
                            <td className={styles.nameCell}>
                              <div className={styles.keyName}>{key.name}</div>
                              <div className={styles.keyDescription}>{key.description}</div>
                            </td>
                            <td className={styles.usageCell}>
                              {Math.floor(Math.random() * 100)}
                            </td>
                            <td className={styles.keyCell}>
                              <code className={styles.keyValue} data-key-id={key.id}>
                                {maskApiKey(key.key)}
                              </code>
                            </td>
                            <td className={styles.optionsCell}>
                              <button 
                                className={styles.iconButton}
                                title="Show/Hide Key"
                                onClick={() => {
                                  // Toggle key visibility
                                  const element = document.querySelector(`[data-key-id="${key.id}"]`);
                                  if (element) {
                                    element.textContent = element.textContent.includes('•') ? key.key : maskApiKey(key.key);
                                  }
                                }}
                              >
                                👁️
                              </button>
                              <button 
                                className={styles.iconButton}
                                title="Copy Key"
                                onClick={() => copyToClipboard(key.key)}
                              >
                                📋
                              </button>
                              <button 
                                className={styles.iconButton}
                                title="Edit Key"
                                onClick={() => startEdit(key)}
                              >
                                ✏️
                              </button>
                              <button 
                                className={styles.iconButton}
                                title="Delete Key"
                                onClick={() => handleDelete(key.id)}
                              >
                                🗑️
                              </button>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </Layout>
    </>
  );
} 