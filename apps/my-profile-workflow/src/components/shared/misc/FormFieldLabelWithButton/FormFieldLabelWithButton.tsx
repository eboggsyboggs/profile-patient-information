import IconButton from '@athena/spark/IconButton';
import React from 'react';
import styles from './FormFieldLabelWithButton.module.scss';

interface FormFieldLabelWithButtonProps {
  ariaLabel: string;
  id: string;
  onClick: (e: React.MouseEvent) => void;
  text: string;
  icon: React.ReactNode;
}

const FormFieldLabelWithButton = ({
  ariaLabel,
  id,
  text,
  onClick,
  icon,
}: FormFieldLabelWithButtonProps): JSX.Element => {
  return (
    <>
      {text}
      {/* disabling the following a11y check so the information hidden in the tooltip is discoverable by tabbing */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <span id={id}>
        <IconButton className={styles.iconButton} aria-label={ariaLabel} icon={icon} onClick={onClick}></IconButton>
      </span>
    </>
  );
};

export default FormFieldLabelWithButton;
