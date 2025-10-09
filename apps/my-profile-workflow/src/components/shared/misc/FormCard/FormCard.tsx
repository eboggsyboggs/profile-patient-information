import SCIForm from '~shared/misc/SCIForm/SCIForm';
import Heading from '@athena/spark/Heading';
import Signpost from '@athena/spark/Signpost';
import useIsMobile from '@athena/spark/useIsMobile';
import React from 'react';
import { useTranslation } from 'react-i18next';
import FormSubtitle from '~shared/headings/FormSubtitle/FormSubtitle';
import { SectionHeaderProps } from '~shared/headings/SectionHeader/SectionHeader';
import { REQUIRED_MARKER } from '~workflows/PatientInfo/constants';
import Divider from '../Divider';
import styles from './FormCard.module.scss';

interface InfoProps {
  heading: string;
  text: string;
}

const Info = ({ heading, text }: InfoProps): JSX.Element => {
  return (
    <div className={styles.infoWrapper}>
      <Heading className={styles.infoHeading} tag="h3" variant="subsection">
        {heading}
      </Heading>
      <div className={styles.infoText}>{text}</div>
    </div>
  );
};

interface FooterProps {
  buttonLeft?: React.ReactNode;
  buttonRight?: React.ReactNode;
  alert?: React.ReactNode;
}

const Footer = ({ alert, buttonLeft, buttonRight }: FooterProps): JSX.Element => {
  const isMobile = useIsMobile();
  return (
    <div className={styles.footerWrapper}>
      {alert && <>{alert}</>}
      <div className={styles.buttonWrapper}>
        {
          // The right button should display on top on mobile layout, so render it first.
          isMobile ? (
            <>
              {buttonRight && <>{buttonRight}</>}
              {buttonLeft && <>{buttonLeft}</>}
            </>
          ) : (
            <>
              {buttonLeft && <>{buttonLeft}</>}
              {buttonRight && <>{buttonRight}</>}
            </>
          )
        }
      </div>
    </div>
  );
};

interface FormCardProps {
  showRequiredFieldSignpost?: boolean;
  header?: SectionHeaderProps;
  info?: InfoProps;
  body: React.ReactNode;
  footer: FooterProps;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

const FormCard = ({
  header,
  info,
  body,
  footer,
  onSubmit,
  showRequiredFieldSignpost = false,
}: FormCardProps): JSX.Element => {
  const { t } = useTranslation();

  return (
    <SCIForm labelAlwaysAbove layout="large" onSubmit={onSubmit} requiredLabelText="*">
      {showRequiredFieldSignpost && (
        <Signpost type="info" className="fe_u_margin--bottom-medium signpost preventFullWidth">
          {REQUIRED_MARKER} {t('REQUIRED_FIELD_SIGNPOST')}
        </Signpost>
      )}
      {/** Using aria-live so this heading is announced upon route change */}
      {header && <FormSubtitle aria-live="assertive" {...header} />}
      {info && <Info {...info} />}
      {body}
      <Divider />
      <Footer {...footer} />
    </SCIForm>
  );
};

export default FormCard;
