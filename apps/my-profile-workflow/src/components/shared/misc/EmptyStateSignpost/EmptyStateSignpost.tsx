import Signpost from '@athena/spark/Signpost';
import React from 'react';
import styles from './EmptyStateSignpost.module.scss';
import classNames from 'classnames';

interface EmptyStateSignpostProps {
  className?: string;
}

const EmptyStateSignpost: React.FC<React.PropsWithChildren<EmptyStateSignpostProps>> = ({ className, children }) => {
  return (
    <Signpost className={classNames(styles.emptyStateSignpost, className)} type="info" verticallyCenterContent>
      {children}
    </Signpost>
  );
};

export default EmptyStateSignpost;
