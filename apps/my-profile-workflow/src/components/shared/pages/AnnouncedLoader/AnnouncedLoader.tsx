import React from 'react';
import { useTranslation } from 'react-i18next';
import cx from 'classnames';
import ProgressIndicator, { ProgressIndicatorProps } from '@athena/spark/ProgressIndicator';
import styles from './AnnouncedLoader.module.scss';

interface AnnouncedLoaderProps
  extends Pick<ProgressIndicatorProps, 'description' | 'className' | 'show' | 'description'> {
  children?: React.ReactNode;
  displayLoadingText?: boolean;
  loadingText?: string;
  loadingCompleteText?: string;
  /*
   * While "show" determines the visibility of the children, this determines when they're rendered to the DOM.
   * Leaving undefined will default rendering to "!show".
   */
  shouldPrerenderChildren?: boolean;
  show?: boolean;
  size?: 'card' | 'inline';
}

/**
 * Use whenever loading needs to be announced by the screenreader.
 *
 * No children will be visible as long as the "show" prop is true; use the shouldPrerenderChildren prop to
 * mount the components early, for any data fetching the children might do that should behind the
 * ProgressIndicator spinner (otherwise, components will be mounted after loading completes).
 */
export const AnnouncedLoader: React.FC<AnnouncedLoaderProps> = ({
  className,
  children,
  displayLoadingText = false,
  loadingText,
  loadingCompleteText,
  shouldPrerenderChildren = false,
  show = true,
  size = 'card',
}) => {
  const { t } = useTranslation();
  loadingText ||= t('LOADING');
  loadingCompleteText ||= t('LOADING_COMPLETE');

  return (
    <>
      <div aria-live="polite" role="alert">
        <p className="fe_u_visually-hidden">{show ? loadingText : loadingCompleteText}</p>
      </div>
      <ProgressIndicator
        className={cx(styles[`${size}AnnouncedLoader`], className)}
        description={displayLoadingText ? loadingText : undefined}
        shape="circular"
        show={show}
        variant="indeterminate"
      />
      {Boolean(shouldPrerenderChildren || !show) && (
        <div className={cx({ 'fe_u_visually-hidden': show })}>{children}</div>
      )}
    </>
  );
};

export default AnnouncedLoader;
