import FormField from '@athena/spark/FormField';
import Select from '@athena/spark/Select';
import useIsMobile from '@athena/spark/useIsMobile';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { RoutePath } from '~routes';
import { AmplitudeButton } from '~shared/buttons/Amplitude';
import LinkButton from '~shared/buttons/LinkButton';
import FormCard from '~shared/misc/FormCard';
import { Patient } from '~types/shared';

interface EditBillingInfoProps {
	readonly patient: Patient;
}

const EditBillingInfo: React.FC<EditBillingInfoProps> = ({ patient }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const isMobile = useIsMobile();
	
	const [sendBillsTo, setSendBillsTo] = useState('patient');

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		// TODO: Implement billing info save logic
		navigate(RoutePath.Profile);
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSendBillsTo(e.target.value);
	};

	return (
		<div tabIndex={0}>
			<FormCard
				header={{
					children: (
						<>
							<LinkButton
								to={RoutePath.Profile}
								styleAs="text"
							>
								← {t('BACK_TO_PROFILE')}
							</LinkButton>
							<div>{t('BILLING_INFORMATION')}</div>
						</>
					),
				}}
				onSubmit={handleSubmit}
				body={
					<section>
						<FormField
							id="sendBillsTo"
							label={t('SEND_BILLS_TO')}
							value={sendBillsTo}
							onChange={handleChange}
							inputAs={Select}
							options={[
								{ value: 'patient', text: 'Patient' },
								{ value: 'guarantor', text: 'Guarantor' },
								{ value: 'other', text: 'Other' },
							]}
						/>
						<div style={{ marginTop: '24px' }}>
							<LinkButton
								to={RoutePath.Insurance}
								styleAs="large-solid-dark-button"
							>
								{t('MANAGE_INSURANCE')}
							</LinkButton>
						</div>
					</section>
				}
				footer={{
					buttonLeft: (
						<AmplitudeButton
							action="Cancel"
							onClick={() => navigate(RoutePath.Profile)}
							fullWidth={isMobile}
							size="large"
							variant="outline"
						>
							{t('CANCEL')}
						</AmplitudeButton>
					),
					buttonRight: (
						<AmplitudeButton
							action="Save"
							variant="solid-dark"
							fullWidth={isMobile}
							size="large"
							type="submit"
						>
							{t('SAVE')}
						</AmplitudeButton>
					),
				}}
			/>
		</div>
	);
};

export default EditBillingInfo;
