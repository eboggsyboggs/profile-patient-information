import Heading from '@athena/spark/Heading';
import IconButton from '@athena/spark/IconButton';
import Edit from '@athena/spark/icons/Edit';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { RoutePath } from '~routes';
import LinkButton from '~shared/buttons/LinkButton';
import { Patient } from '~types/shared';
import ProfileSkeleton from './ProfileSkeleton';
import styles from './ProfileView.module.scss';

interface ProfileViewProps {
	readonly patient: Patient;
}

interface ProfileSectionProps {
	title: string;
	editLink: string;
	children: React.ReactNode;
}

const ProfileSection: React.FC<ProfileSectionProps> = ({ title, editLink, children }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	
	return (
		<section className={styles.section}>
			<div className={styles.sectionHeader}>
				<Heading tag="h2" variant="subsection" className={styles.sectionTitle}>
					{title}
				</Heading>
				{/* Mobile: Icon button */}
				<IconButton
					icon={<Edit />}
					onClick={() => navigate(editLink)}
					aria-label={`${t('EDIT')} ${title}`}
					className={styles.editIconButton}
				/>
				{/* Desktop: Text button with icon */}
				<button
					onClick={() => navigate(editLink)}
					className={styles.editTextButton}
					aria-label={`${t('EDIT')} ${title}`}
				>
					<Edit />
					{t('EDIT')}
				</button>
			</div>
			<div className={styles.sectionContent}>
				{children}
			</div>
		</section>
	);
};

interface FieldRowProps {
	label: string;
	value: string | undefined;
}

const FieldRow: React.FC<FieldRowProps> = ({ label, value }) => {
	return (
		<div className={styles.fieldRow}>
			<p className={styles.fieldLabel}>{label}</p>
			<p className={styles.fieldValue}>{value || '—'}</p>
		</div>
	);
};

const ProfileView: React.FC<ProfileViewProps> = ({ patient }) => {
	const { t } = useTranslation();
	const [isLoading, setIsLoading] = useState(true);
	
	useEffect(() => {
		// Show skeleton loader for 2 seconds
		const timer = setTimeout(() => {
			setIsLoading(false);
		}, 2000);
		
		return () => clearTimeout(timer);
	}, []);
	
	if (isLoading) {
		return <ProfileSkeleton />;
	}
	
	const { info, phone, address, demographics, sogi } = patient;
	
	// Format phone numbers for display
	const formatPhoneDisplay = (phoneNumber: string) => {
		if (!phoneNumber) return '';
		const cleaned = phoneNumber.replace(/\D/g, '');
		if (cleaned.length === 10) {
			return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
		}
		return phoneNumber;
	};
	
	// Format date for display
	const formatDateDisplay = (dateString: string) => {
		if (!dateString) return '';
		const parts = dateString.split('-');
		if (parts.length === 3) {
			return `${parts[1]}/${parts[2]}/${parts[0]}`;
		}
		return dateString;
	};
	
	return (
		<div className={styles.container}>
			<div className={styles.header}>
				<LinkButton
					to={RoutePath.Hub}
					styleAs="text"
					className={styles.backButton}
				>
					← {t('BACK_TO_PROFILE')}
				</LinkButton>
			</div>
			
			<Heading tag="h1" variant="page" className={styles.pageTitle}>
				{t('PATIENT_INFORMATION')}
			</Heading>
			
			<ProfileSection
				title={t('CONTACT_INFORMATION')}
				editLink={RoutePath.ProfileEditContact}
			>
				<FieldRow label={t('EMAIL')} value={info.email} />
				<FieldRow label={t('PRIMARY_PHONE')} value={phone.phoneType} />
				<FieldRow label={t('MOBILE')} value={formatPhoneDisplay(phone.mobilePhone)} />
				<FieldRow label={t('HOME')} value={formatPhoneDisplay(phone.homePhone)} />
				<FieldRow label={t('MAILING_ADDRESS')} value={address.line} />
				{address.unit && <FieldRow label="" value={address.unit} />}
				<FieldRow label="" value={`${address.city}, ${address.state} ${address.postalCode}`} />
				
				<div className={styles.subsection}>
					<Heading tag="h3" variant="subsection" className={styles.subsectionTitle}>
						{t('EMERGENCY_CONTACT')}
					</Heading>
					<FieldRow label={t('NAME')} value="Eddie Greene" />
					<FieldRow label={t('RELATIONSHIP_TO_PATIENT')} value="Father" />
					<FieldRow label={t('PHONE')} value="(512) 345-6789" />
				</div>
				
				<div className={styles.subsection}>
					<Heading tag="h3" variant="subsection" className={styles.subsectionTitle}>
						{t('GUARDIAN')}
					</Heading>
					<FieldRow label={t('RELATIONSHIP_TO_PATIENT')} value="Father" />
					<FieldRow label={t('NAME')} value="Eddie Greene" />
				</div>
			</ProfileSection>
			
			<ProfileSection
				title={t('BILLING_INFORMATION')}
				editLink={RoutePath.ProfileEditBilling}
			>
				<FieldRow label={t('SEND_BILLS_TO')} value="Patient" />
				<LinkButton
					to={RoutePath.Insurance}
					styleAs="text"
					className={styles.manageLink}
				>
					{t('MANAGE_INSURANCE')} →
				</LinkButton>
			</ProfileSection>
			
			<ProfileSection
				title={t('PERSONAL_INFORMATION')}
				editLink={RoutePath.ProfileEditPersonal}
			>
				<FieldRow label={t('NAME')} value={`${info.firstName} ${info.lastName}`} />
				<FieldRow label={t('FIRST_NAME_USED')} value={info.firstNameUsed || info.firstName} />
				<FieldRow label={t('DOB')} value={formatDateDisplay(info.birthDate)} />
				<FieldRow label={t('ASSIGNED_SEX')} value={sogi.sex} />
				<FieldRow label={t('PRONOUNS')} value={sogi.pronouns} />
				<FieldRow label={t('SEXUAL_ORIENTATION')} value={sogi.orientation} />
				<FieldRow label={t('GENDER_IDENTITY')} value={sogi.gender} />
				<FieldRow label={t('PREFERRED_LANGUAGE')} value={demographics.language} />
				<FieldRow label={t('RACE')} value={demographics.races.join(', ')} />
				<FieldRow label={t('ETHNICITY')} value={demographics.ethnicities.join(', ')} />
				<FieldRow label={t('MARITAL_STATUS')} value={demographics.maritalStatus} />
			</ProfileSection>
		</div>
	);
};

export default ProfileView;
