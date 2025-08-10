import Sidebar from './Sidebar';
import { useSidebar } from '../context/SidebarContext';
import styles from '../styles/Layout.module.css';

const Layout = ({ children, showSidebar = true }) => {
  const { isSidebarOpen } = useSidebar();

  return (
    <div className={styles.layout}>
      {showSidebar && <Sidebar />}
      <main className={`${styles.main} ${showSidebar && isSidebarOpen ? styles.mainWithSidebar : ''}`}>
        {children}
      </main>
    </div>
  );
};

export default Layout; 