import Heading, { HeadingProps } from '@athena/spark/Heading';
import React from 'react';
import styles from './FormSubtitle.module.scss';

export interface FormSubtitleProps extends HeadingProps {
  children: React.ReactNode;
}

/**  Renders a section header with a line underneath. */
export default function FormSubtitle({ children, ...rest }: FormSubtitleProps) {
  return (
    <header>
      <div className={styles.wrapper}>
        <Heading variant="subsection" tag="h2" className={styles.heading} {...rest}>
          {children}
        </Heading>
      </div>
    </header>
  );
}
