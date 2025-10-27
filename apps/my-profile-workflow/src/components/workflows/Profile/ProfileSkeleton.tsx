import Heading from '@athena/spark/Heading';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RoutePath } from '~routes';
import LinkButton from '~shared/buttons/LinkButton';
import styles from './ProfileSkeleton.module.scss';

const SkeletonField: React.FC = () => {
	return (
		<div className={styles.skeletonField}>
			<div className={styles.skeletonLabel} />
			<div className={styles.skeletonValue} />
		</div>
	);
};

const ProfileSkeleton: React.FC = () => {
	const { t } = useTranslation();
	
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
			
			{/* Contact Information Section */}
			<section className={styles.section}>
				<div className={styles.sectionHeader}>
					<Heading tag="h2" variant="subsection" className={styles.sectionTitle}>
						{t('CONTACT_INFORMATION')}
					</Heading>
					<div className={styles.editButtonSkeleton} />
				</div>
				<div className={styles.sectionContent}>
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
				</div>
			</section>
			
			{/* Billing Information Section */}
			<section className={styles.section}>
				<div className={styles.sectionHeader}>
					<Heading tag="h2" variant="subsection" className={styles.sectionTitle}>
						{t('BILLING_INFORMATION')}
					</Heading>
					<div className={styles.editButtonSkeleton} />
				</div>
				<div className={styles.sectionContent}>
					<SkeletonField />
				</div>
			</section>
			
			{/* Personal Information Section */}
			<section className={styles.section}>
				<div className={styles.sectionHeader}>
					<Heading tag="h2" variant="subsection" className={styles.sectionTitle}>
						{t('PERSONAL_INFORMATION')}
					</Heading>
					<div className={styles.editButtonSkeleton} />
				</div>
				<div className={styles.sectionContent}>
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
					<SkeletonField />
				</div>
			</section>
		</div>
	);
};

export default ProfileSkeleton;
