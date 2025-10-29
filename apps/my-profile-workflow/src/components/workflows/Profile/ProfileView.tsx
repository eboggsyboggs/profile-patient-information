import Heading from '@athena/spark/Heading';
import IconButton from '@athena/spark/IconButton';
import TabPane from '@athena/spark/TabPane';
import Tabs from '@athena/spark/Tabs';
import Edit from '@athena/spark/icons/Edit';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AvailableLanguages } from '~i18n';
import { RoutePath } from '~routes';
import LinkButton from '~shared/buttons/LinkButton';
import useValueSetsQuery from '~shared/hooks/useValueSetsQuery';
import { Patient } from '~types/shared';
import EditBillingInfo from './EditBillingInfo';
import EditContactInfo from './EditContactInfo';
import EditPersonalInfo from './EditPersonalInfo';
import ProfileSkeleton from './ProfileSkeleton';
import styles from './ProfileView.module.scss';

interface ProfileViewProps {
	readonly patient: Patient;
}

interface ProfileSectionProps {
	title: string;
	editLink?: string;
	onEdit?: () => void;
	children: React.ReactNode;
}

const ProfileSection: React.FC<ProfileSectionProps> = ({ title, editLink, onEdit, children }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	
	const handleEdit = () => {
		if (onEdit) {
			onEdit();
		} else if (editLink) {
			navigate(editLink);
		}
	};
	
	return (
		<section className={styles.section}>
			<div className={styles.editButtonContainer}>
				{/* Mobile: Icon button */}
				<IconButton
					icon={<Edit />}
					onClick={handleEdit}
					aria-label={`${t('EDIT')} ${title}`}
					className={styles.editIconButton}
				/>
				{/* Desktop: Text button with icon */}
				<button
					onClick={handleEdit}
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
	const { t, i18n } = useTranslation();
	const { demographicsFields } = useValueSetsQuery();
	const [isLoading, setIsLoading] = useState(true);
	const [isEditingContact, setIsEditingContact] = useState(false);
	const [isEditingBilling, setIsEditingBilling] = useState(false);
	const [isEditingPersonal, setIsEditingPersonal] = useState(false);
	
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
	
	// Format date for display (MM/DD/YYYY)
	const formatDateDisplay = (dateString: string) => {
		if (!dateString) return '';
		const parts = dateString.split('-');
		if (parts.length === 3) {
			// dateString is in YYYY-MM-DD format, convert to MM/DD/YYYY
			const [year, month, day] = parts;
			return `${month}/${day}/${year}`;
		}
		return dateString;
	};
	
	// Helper function to map codes to text labels
	const getValueSetText = (codes: string[], valueSetKey: 'races' | 'ethnicities') => {
		if (!codes || codes.length === 0) return '—';
		
		const lang = i18n.resolvedLanguage as AvailableLanguages;
		const valueSets = demographicsFields?.[valueSetKey]?.[lang];
		
		console.log('getValueSetText DEBUG:', { 
			codes, 
			valueSetKey, 
			lang, 
			hasDemographicsFields: !!demographicsFields,
			hasValueSetKey: !!demographicsFields?.[valueSetKey],
			hasLang: !!demographicsFields?.[valueSetKey]?.[lang],
			valueSetsLength: valueSets?.length,
			firstValueSet: valueSets?.[0]
		});
		
		if (!valueSets || valueSets.length === 0) {
			console.warn('No value sets found, returning codes as-is');
			return codes.join(', ');
		}
		
		const labels = codes
			.map(code => {
				const valueSet = valueSets.find(vs => vs.value === code);
				console.log('Mapping code:', code, 'found:', valueSet?.text || 'NOT FOUND');
				return valueSet?.text || code;
			})
			.filter(Boolean);
		
		const result = labels.length > 0 ? labels.join(', ') : '—';
		console.log('Final result:', result);
		return result;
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
			
			<Tabs className={styles.tabs}>
				<TabPane label="Contact" key="contact">
					{!isEditingContact ? (
						<ProfileSection
							title={t('CONTACT_INFORMATION')}
							onEdit={() => setIsEditingContact(true)}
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
					) : (
						<EditContactInfo onCancel={() => setIsEditingContact(false)} />
					)}
				</TabPane>
				
				<TabPane label="Billing" key="billing">
					{!isEditingBilling ? (
						<ProfileSection
							title={t('BILLING_INFORMATION')}
							onEdit={() => setIsEditingBilling(true)}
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
					) : (
						<EditBillingInfo onCancel={() => setIsEditingBilling(false)} />
					)}
				</TabPane>
				
				<TabPane label="Personal" key="personal">
					{!isEditingPersonal ? (
						<ProfileSection
							title={t('PERSONAL_INFORMATION')}
							onEdit={() => setIsEditingPersonal(true)}
						>
							<FieldRow label={t('NAME')} value={`${info.firstName} ${info.lastName}`} />
							<FieldRow label={t('FIRST_NAME_USED')} value={info.firstNameUsed || info.firstName} />
							<FieldRow label={t('DOB')} value={formatDateDisplay(info.birthDate)} />
							<FieldRow label={t('ASSIGNED_SEX')} value={sogi.sex} />
							<FieldRow label={t('PRONOUNS')} value={sogi.pronouns} />
							<FieldRow label={t('SEXUAL_ORIENTATION')} value={sogi.orientation} />
							<FieldRow label={t('GENDER_IDENTITY')} value={sogi.gender} />
							<FieldRow label={t('PREFERRED_LANGUAGE')} value={demographics.language} />
							<FieldRow label={t('RACE')} value={getValueSetText(demographics.races, 'races')} />
							<FieldRow label={t('ETHNICITY')} value={getValueSetText(demographics.ethnicities, 'ethnicities')} />
							<FieldRow label={t('MARITAL_STATUS')} value={demographics.maritalStatus} />
						</ProfileSection>
					) : (
						<EditPersonalInfo onCancel={() => setIsEditingPersonal(false)} />
					)}
				</TabPane>
			</Tabs>
		</div>
	);
};

export default ProfileView;
