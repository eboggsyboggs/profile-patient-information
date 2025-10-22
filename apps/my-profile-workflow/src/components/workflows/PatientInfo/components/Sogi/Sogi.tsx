import FormField from '@athena/spark/FormField';
import Heading from '@athena/spark/Heading';
import Lightbox from '@athena/spark/Lightbox';
import Select from '@athena/spark/Select';
import Info from '@athena/spark/icons/Info';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AvailableLanguages } from '~i18n';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import FormFieldLabelWithButton from '~shared/misc/FormFieldLabelWithButton';
import { SogiProps } from '~types/shared';
import {
	genderIdentityOtherCode,
	genderIdentityOtherCodeOld,
	orientationOtherCode,
} from '~workflows/PatientInfo/constants';
import styles from './Sogi.module.scss';

const Sogi: React.FC<SogiProps> = (props) => {
	const { sogi, demographicsFields, setVal } = props;

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setVal(e.target.id, e.target.value);
	};
	const { t, i18n } = useTranslation();

	const [showGenderIdentityModal, setShowGenderIdentityModal] = useState(false);
	const genderIsOther =
		sogi.gender === genderIdentityOtherCode ||
		sogi.gender === genderIdentityOtherCodeOld;
	const orientationIsOther = sogi.orientation === orientationOtherCode;

	const handleLightboxButtonClick = (e: React.MouseEvent) => {
		e.preventDefault();
		setShowGenderIdentityModal(true);
	};

	const genderIdentityLabel = (
		<FormFieldLabelWithButton
			id='genderlabel'
			ariaLabel={t('GENDER_IDENTITY_INFO')}
			text={t('GENDER_IDENTITY')}
			icon={<Info />}
			onClick={handleLightboxButtonClick}
		/>
	);

	return (
		<>
			<>
				<FormField
					id='sex'
					className='fe_u_margin--bottom-medium selectStyling preventFullWidth'
					aria-label={t('ASSIGNED_SEX')}
					label={t('ASSIGNED_SEX')}
					value={sogi.sex}
					placeholder={`- ${t('SELECT')} -`}
					onChange={handleChange}
					inputAs={Select}
					options={
						demographicsFields.sexes[
							i18n.resolvedLanguage as AvailableLanguages
						]
					}
				/>
				<FormField
					id='gender'
					className='fe_u_margin--bottom-xsmall selectStyling preventFullWidth noLabel'
					aria-label={t('GENDER_IDENTITY')}
					label={genderIdentityLabel}
					value={sogi.gender}
					placeholder={`- ${t('SELECT')} -`}
					onChange={handleChange}
					inputAs={Select}
					options={
						demographicsFields.genders[
							i18n.resolvedLanguage as AvailableLanguages
						]
					}
				/>
				{genderIsOther && (
					<RequiredFormField
						id='genderOther'
						className='fe_u_margin--bottom-xsmall'
						placeholder={t('PLEASE_DESCRIBE')}
						ariaLabel={t('OTHER_PLEASE_SPECIFY')}
						label={t('OTHER_PLEASE_SPECIFY')}
						value={sogi.genderOther}
						onChange={handleChange}
						required={genderIsOther}
					/>
				)}

				<FormField
					id='orientation'
					className={`fe_u_margin--bottom-${orientationIsOther ? 'small' : 'medium'} selectStyling preventFullWidth`}
					aria-label={t('SEXUAL_ORIENTATION')}
					label={t('SEXUAL_ORIENTATION')}
					value={sogi.orientation}
					placeholder={`- ${t('SELECT')} -`}
					onChange={handleChange}
					inputAs={Select}
					options={
						demographicsFields.orientations[
							i18n.resolvedLanguage as AvailableLanguages
						]
					}
				/>
				{orientationIsOther && (
					<RequiredFormField
						id='orientationOther'
						className='fe_u_margin--bottom-large'
						placeholder={t('PLEASE_DESCRIBE')}
						ariaLabel={t('OTHER_PLEASE_SPECIFY')}
						label={t('OTHER_PLEASE_SPECIFY')}
						value={sogi.orientationOther}
						onChange={handleChange}
						required={orientationIsOther}
					/>
				)}
				<FormField
					id='pronouns'
					className='fe_u_margin--bottom-none selectStyling preventFullWidth'
					aria-label={t('PRONOUNS')}
					label={t('PRONOUNS')}
					value={sogi.pronouns}
					placeholder={`- ${t('SELECT')} -`}
					onChange={handleChange}
					inputAs={Select}
					options={
						demographicsFields.pronouns[
							i18n.resolvedLanguage as AvailableLanguages
						]
					}
				/>
			</>
			<Lightbox
				show={showGenderIdentityModal}
				aria-label={t('GENDER_IDENTITY')}
				onHide={() => setShowGenderIdentityModal(false)}
				header={t('GENDER_IDENTITY_TITLE')}
				className={styles.genderIdentityLightbox}>
				<p>{t('GENDER_IDENTITY') + ' ' + t('GENDER_IDENTITY_TEXT')}</p>
				<div className='fe_u_margin--bottom-medium'>
					<Heading variant='subsection' tag='h3'>
						{t('TG_MALE')}
					</Heading>
					{t('TG_MALE_TEXT')}
				</div>
				<div className='fe_u_margin--bottom-medium'>
					<Heading variant='subsection' tag='h3'>
						{t('TG_FEMALE')}
					</Heading>
					{t('TG_FEMALE_TEXT')}
				</div>
				<div className='fe_u_margin--bottom-medium'>
					<Heading variant='subsection' tag='h3'>
						{t('GENDER_NON_CONFORMING')}
					</Heading>
					{t('GENDER_NON_CONFORMING_TEXT')}
				</div>
			</Lightbox>
		</>
	);
};

export default Sogi;
