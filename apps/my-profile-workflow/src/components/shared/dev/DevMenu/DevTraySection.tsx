import React from 'react';
import styles from './DevMenu.module.scss';

interface DevTraySectionProps {
  title: string;
}

const DevTraySection: React.FC<React.PropsWithChildren<DevTraySectionProps>> = ({ children, title }) => {
  return (
    <div>
      <h3 className={styles.trayH3}>{title}</h3>
      {children}
    </div>
  );
};

export default DevTraySection;
