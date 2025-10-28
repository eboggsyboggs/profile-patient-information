import Checkbox from '@athena/spark/Checkbox';
import FormField from '@athena/spark/FormField';
import Select from '@athena/spark/Select';
import Close from '@athena/spark/icons/Close';
import useIsMobile from '@athena/spark/useIsMobile';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { RoutePath } from '~routes';
import { AmplitudeButton } from '~shared/buttons/Amplitude';
import LinkButton from '~shared/buttons/LinkButton';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import FormCard from '~shared/misc/FormCard';
import usePatient from '~shared/stores/usePatient';
import { Address, Patient } from '~types/shared';
import { STATES_OPTIONS } from '~workflows/PatientInfo/constants';

interface EditBillingInfoProps {
	readonly patient?: Patient;
	readonly onCancel?: () => void;
}

const EditBillingInfo: React.FC<EditBillingInfoProps> = ({ patient: patientProp, onCancel }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { patient: patientFromStore } = usePatient();
	const patient = patientProp || patientFromStore;
	const isMobile = useIsMobile();
	
	const [sendBillsTo, setSendBillsTo] = useState('patient');
	const [useDifferentAddress, setUseDifferentAddress] = useState(false);
	const [billingFirstName, setBillingFirstName] = useState('');
	const [billingLastName, setBillingLastName] = useState('');
	const [billingPhone, setBillingPhone] = useState('');
	const [billingEmail, setBillingEmail] = useState('');
	const [billingAddress, setBillingAddress] = useState<Address>({
		line: '',
		unit: '',
		city: '',
		state: '',
		postalCode: '',
		country: 'US',
	});

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		// TODO: Implement billing info save logic
		if (onCancel) {
			onCancel();
		} else {
			navigate(RoutePath.Profile);
		}
	};

	const handleCancel = () => {
		if (onCancel) {
			onCancel();
		} else {
			navigate(RoutePath.Profile);
		}
	};

	const handleAddressChange = (field: keyof Address, value: string) => {
		setBillingAddress(prev => ({
			...prev,
			[field]: value,
		}));
	};

	return (
		<div tabIndex={0} style={{ position: 'relative' }}>
			{onCancel && (
				<>
					<style>{`
						.src-components-shared-misc-Divider-Divider-module__divider--r2LBe {
							display: none !important;
						}
					`}</style>
					<div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '16px' }}>
						<button
							type="button"
							onClick={handleCancel}
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: '8px',
								padding: '4px 8px',
								borderRadius: '4px',
								color: 'var(--components-button-text-only-label, #0275d4)',
								fontFamily: 'Source Sans Pro, sans-serif',
								fontSize: '20px',
								fontWeight: 600,
								lineHeight: '24px',
								textDecoration: 'none',
								cursor: 'pointer',
								background: 'transparent',
								border: 'none',
							}}
						>
							<Close />
							{t('CANCEL')}
						</button>
					</div>
				</>
			)}
			<FormCard
				header={!onCancel ? {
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
				} : undefined}
				onSubmit={handleSubmit}
				body={
					<section>
						<RequiredFormField
							id="sendBillsTo"
							ariaLabel={t('SEND_BILLS_TO')}
							label={t('SEND_BILLS_TO')}
							value={sendBillsTo}
							onChange={(e) => setSendBillsTo(e.target.value)}
							inputAs={Select}
							options={[
								{ value: 'patient', text: 'Patient' },
								{ value: 'guarantor', text: 'Guarantor' },
								{ value: 'other', text: 'Other' },
							]}
							required
							className="fe_u_margin--bottom-medium"
						/>
						
						<div style={{ marginBottom: '24px' }}>
							<h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>
								Current billing address
							</h3>
							<p style={{ margin: 0, color: '#5a5a5a' }}>
								{patient?.address?.line}
								{patient?.address?.unit && `, ${patient.address.unit}`}
							</p>
							<p style={{ margin: 0, color: '#5a5a5a' }}>
								{patient?.address?.city}, {patient?.address?.state} {patient?.address?.postalCode}
							</p>
						</div>
						
						{sendBillsTo !== 'patient' && (
							<>
								<RequiredFormField
									id="billingFirstName"
									ariaLabel="First name"
									label="First name"
									value={billingFirstName}
									onChange={(e) => setBillingFirstName(e.target.value)}
									required
									className="fe_u_margin--bottom-small"
								/>
								<RequiredFormField
									id="billingLastName"
									ariaLabel="Last name"
									label="Last name"
									value={billingLastName}
									onChange={(e) => setBillingLastName(e.target.value)}
									required
									className="fe_u_margin--bottom-small"
								/>
								<FormField
									id="billingPhone"
									ariaLabel="Billing phone"
									label="Billing phone"
									value={billingPhone}
									onChange={(e) => setBillingPhone(e.target.value)}
									className="fe_u_margin--bottom-small"
								/>
								<FormField
									id="billingEmail"
									ariaLabel="Billing email"
									label="Billing email"
									value={billingEmail}
									onChange={(e) => setBillingEmail(e.target.value)}
									className="fe_u_margin--bottom-medium"
								/>
							</>
						)}
						
						<Checkbox
							id="useDifferentAddress"
							description="Send bills to a different address"
							checked={useDifferentAddress}
							onChange={(e) => setUseDifferentAddress(e.target.checked)}
							className="fe_u_margin--bottom-medium"
						/>
						
						{useDifferentAddress && (
							<div>
								<RequiredFormField
									id="billingLine"
									ariaLabel={t('MAILING_ADDRESS')}
									label={t('MAILING_ADDRESS')}
									value={billingAddress.line}
									onChange={(e) => handleAddressChange('line', e.target.value)}
									required
									className="fe_u_margin--bottom-small"
								/>
								<FormField
									id="billingUnit"
									label={t('UNIT')}
									placeholder={t('UNIT_PLACEHOLDER')}
									value={billingAddress.unit}
									onChange={(e) => handleAddressChange('unit', e.target.value)}
									className="fe_u_margin--bottom-medium"
								/>
								<RequiredFormField
									id="billingCity"
									ariaLabel={t('CITY')}
									label={t('CITY')}
									value={billingAddress.city}
									onChange={(e) => handleAddressChange('city', e.target.value)}
									required
								/>
								<div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
									<RequiredFormField
										id="billingState"
										ariaLabel={t('STATE')}
										label={t('STATE')}
										placeholder={`- ${t('SELECT')} -`}
										value={billingAddress.state}
										onChange={(e) => handleAddressChange('state', e.target.value)}
										inputAs={Select}
										options={STATES_OPTIONS}
										required
										style={{ flex: 1 }}
									/>
									<RequiredFormField
										id="billingPostalCode"
										ariaLabel={t('POSTAL_CODE')}
										label={t('POSTAL_CODE')}
										value={billingAddress.postalCode}
										onChange={(e) => handleAddressChange('postalCode', e.target.value)}
										required
										style={{ flex: 1 }}
									/>
								</div>
							</div>
						)}
						
						<div style={{ marginTop: '24px' }}>
							<a
								href="#"
								onClick={(e) => e.preventDefault()}
								style={{
									color: 'var(--components-button-text-only-label, #0275d4)',
									textDecoration: 'none',
									fontSize: '16px',
									fontWeight: 600,
								}}
								onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'}
								onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}
							>
								{t('MANAGE_INSURANCE')} →
							</a>
						</div>
					</section>
				}
				footer={{
					buttonLeft: (
						<AmplitudeButton
							action="Cancel"
							onClick={handleCancel}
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
