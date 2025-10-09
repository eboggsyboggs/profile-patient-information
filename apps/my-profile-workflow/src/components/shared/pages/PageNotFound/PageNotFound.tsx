import { RoutePath } from '@/Routes';
import SparkPageNotFound from '@athena/spark/PageNotFound';
import cx from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';
import LinkButton from '~shared/buttons/LinkButton';
import styles from './PageNotFound.module.scss';

const PageNotFound: React.FC = () => {
	const { t } = useTranslation();
	return (
		<SparkPageNotFound
			className={cx('page', styles.notFound)}
			heading={t('PAGE_NOT_FOUND_HEADING')}
			content={<p>{t('PAGE_NOT_FOUND_CONTENT')}</p>}
			buttons={
				<LinkButton to={RoutePath.Hub}>{t('BACK_TO_CHECK_IN')}</LinkButton>
			}
		/>
	);
};

export default PageNotFound;
