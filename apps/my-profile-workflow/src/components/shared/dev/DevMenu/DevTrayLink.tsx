import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import cx from 'classnames';
import styles from './DevMenu.module.scss';

interface DevTrayLinkProps {
  slug: string;
  title: string;
  search?: string;
  disabled?: boolean;
}

const DevTrayLink: React.FC<DevTrayLinkProps> = ({ title, slug, disabled, search }) => {
  const location = useLocation();
  return (
    <li>
      {disabled ? (
        title
      ) : (
        <NavLink
          to={{
            hash: '',
            pathname: `${slug}`,
            search,
          }}
          className={cx({ [styles.currentPage]: location.pathname === slug && location.search === (search || '') })}
        >
          {title}
        </NavLink>
      )}
    </li>
  );
};

export default DevTrayLink;
