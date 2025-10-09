import React from 'react';
import styles from './Divider.module.scss';

const Divider: React.FC = () => {
  return <hr aria-hidden="true" className={styles.divider} />;
};

export default Divider;
