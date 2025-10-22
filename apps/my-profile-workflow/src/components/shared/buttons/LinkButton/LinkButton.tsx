import { StyleLinkAs, styleLinkAs } from '@athena/spark/Link';
import cx from 'classnames';
import React from 'react';
import { Link, LinkProps } from 'react-router-dom';
import styles from './LinkButton.module.scss';

export interface LinkButtonProps extends LinkProps {
  className?: string;
  styleAs?: StyleLinkAs;
}

// Use this component rather than a button if your button only navigates to another page
// This Link uses react-router (rather than Spark's) because this will maintain state
// while Spark's href approach will cause you to lose state
const LinkButton: React.FC<React.PropsWithChildren<LinkButtonProps>> = ({
  className,
  styleAs,
  children,
  ...linkProps
}) => {
  return (
    <Link {...linkProps} className={cx(styles, className, styleLinkAs(styleAs || 'large-solid-dark-button'))}>
      {children}
    </Link>
  );
};

export default LinkButton;
