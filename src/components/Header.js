import { useSidebar } from '../context/SidebarContext';
import styles from '../styles/Header.module.css';

const Header = ({ title = "Overview", breadcrumb = "Pages / Overview" }) => {
  const { toggleSidebar } = useSidebar();

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <div className={styles.headerLeft}>
          <button 
            className={styles.hamburgerButton}
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <span className={styles.hamburgerLine}></span>
            <span className={styles.hamburgerLine}></span>
            <span className={styles.hamburgerLine}></span>
          </button>
          <div>
            <h1>{title}</h1>
            <p className={styles.breadcrumb}>{breadcrumb}</p>
          </div>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.status}>
            <span className={styles.statusDot}></span>
            Operational
          </span>
          <div className={styles.socialIcons}>
            <span>🔗</span>
            <span>🐦</span>
            <span>✉️</span>
          </div>
          <div className={styles.usageIndicator}>67%</div>
        </div>
      </div>
    </header>
  );
};

export default Header; 