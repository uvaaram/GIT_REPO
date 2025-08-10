import { useRouter } from 'next/router';
import { useState } from 'react';
import { useSidebar } from '../context/SidebarContext';
import styles from '../styles/Sidebar.module.css';

const Sidebar = () => {
  const router = useRouter();
  const [activeItem, setActiveItem] = useState('Overview');
  const { isSidebarOpen } = useSidebar();

  const menuItems = [
    { name: 'Overview', icon: '🏠', path: '/dashboards' },
    { name: 'Research Assistant', icon: '🔍', path: '/research' },
    { name: 'Research Reports', icon: '📊', path: '/reports' },
    { name: 'API Playground', icon: '🔧', path: '/playground' },
    { name: 'Invoices', icon: '📄', path: '/invoices' },
    { name: 'Documentation', icon: '📚', path: '/docs' },
  ];

  const handleNavigation = (item) => {
    setActiveItem(item.name);
    if (item.path === '/dashboards' || item.path === '/playground') {
      router.push(item.path);
    } else {
      // For demo purposes, these will just update the active state
      console.log(`Navigating to ${item.name}`);
    }
  };

  return (
    <div className={`${styles.sidebar} ${isSidebarOpen ? styles.sidebarOpen : styles.sidebarClosed}`}>
      {/* Header */}
      <div className={styles.sidebarHeader}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>A</div>
          <span className={styles.logoText}>API Management</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className={styles.sidebarNav}>
        <ul className={styles.navList}>
          {menuItems.map((item) => (
            <li key={item.name}>
              <button
                className={`${styles.navItem} ${
                  activeItem === item.name ? styles.navItemActive : ''
                }`}
                onClick={() => handleNavigation(item)}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span className={styles.navText}>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className={styles.sidebarFooter}>
        <button 
          className={styles.backButton}
          onClick={() => router.push('/')}
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
};

export default Sidebar; 