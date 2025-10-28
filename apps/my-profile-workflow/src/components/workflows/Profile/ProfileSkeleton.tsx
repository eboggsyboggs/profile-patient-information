import Heading from '@athena/spark/Heading';
import TabPane from '@athena/spark/TabPane';
import Tabs from '@athena/spark/Tabs';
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
			
			<Tabs className={styles.tabs}>
				<TabPane label="Contact" key="contact">
					<section className={styles.section}>
						<div className={styles.editButtonContainer}>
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
				</TabPane>
				
				<TabPane label="Billing" key="billing">
					<section className={styles.section}>
						<div className={styles.editButtonContainer}>
							<div className={styles.editButtonSkeleton} />
						</div>
						<div className={styles.sectionContent}>
							<SkeletonField />
						</div>
					</section>
				</TabPane>
				
				<TabPane label="Personal" key="personal">
					<section className={styles.section}>
						<div className={styles.editButtonContainer}>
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
				</TabPane>
			</Tabs>
		</div>
	);
};

export default ProfileSkeleton;
