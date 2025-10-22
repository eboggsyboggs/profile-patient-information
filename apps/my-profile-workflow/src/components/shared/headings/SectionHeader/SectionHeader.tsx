import Heading, { HeadingProps } from '@athena/spark/Heading';
import React from 'react';
import styles from './SectionHeader.module.scss';

export interface SectionHeaderProps extends HeadingProps {
  children: React.ReactNode;
}

// Renders a bold section header with no line underneath
export default function SectionHeader({ children, ...rest }: SectionHeaderProps) {
  return (
    <header>
      <div className={styles.wrapper}>
        <Heading variant="section" tag="h2" className={styles.heading} {...rest}>
          {children}
        </Heading>
      </div>
    </header>
  );
}
