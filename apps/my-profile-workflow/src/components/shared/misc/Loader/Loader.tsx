import React from 'react';
import styles from './Loader.module.scss';
import Loader from '@athena/spark/Loader';
import { useTranslation } from 'react-i18next';

interface LoaderProps {
  name: string;
}

const CustomLoader: React.FC<LoaderProps> = ({ name }) => {
  const { t } = useTranslation();

  return (
    <div className={styles.loaderContainer}>
      <div aria-live="polite" role="alert" className={styles.srOnly}>
        {t('LOADING_SPECIFIC', { name })}
      </div>
      <Loader loading />
    </div>
  );
};

export default CustomLoader;
