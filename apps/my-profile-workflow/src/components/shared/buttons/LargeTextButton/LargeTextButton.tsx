import React from 'react';
import styles from './LargeTextButton.module.scss';
import { AmplitudeButton, AmplitudeButtonProps } from '~shared/buttons/Amplitude/AmplitudeButton';

// Spark does not currently support variant="text" and size="large"
// So we're using this wrapper and custom styling to replicate the behavior
const LargeTextButton = (props: AmplitudeButtonProps) => {
  return (
    <AmplitudeButton variant="text" size="medium" {...props} className={styles.button}>
      {props.children}
    </AmplitudeButton>
  );
};

export default LargeTextButton;
