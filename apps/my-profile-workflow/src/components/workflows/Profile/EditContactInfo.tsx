import { useMutation } from '@apollo/client';
import Button from '@athena/spark/Button';
import Heading from '@athena/spark/Heading';
import Signpost from '@athena/spark/Signpost';
import Close from '@athena/spark/icons/Close';
import useIsMobile from '@athena/spark/useIsMobile';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
	cleanString,
	convertPhoneToFHIR,
	convertPhoneToUX,
	formatEmail,
} from '~lib/format';
import { scrollToElement } from '~lib/misc';
import PUT_PATIENT from '~mutations/patient';
import { RoutePath } from '~routes';
import { AmplitudeButton } from '~shared/buttons/Amplitude';
import LinkButton from '~shared/buttons/LinkButton';
import usePatientQuery from '~shared/hooks/usePatientQuery';
import useAlert from '~shared/stores/useAlert';
import usePatient from '~shared/stores/usePatient';
import useWorkflowJWT from '~shared/stores/useWorkflowJWT';
import {
	ErrorsState,
	Patient,
	PhoneConsent,
	PutPatientInput,
	TokenResponse,
} from '~types/shared';
import { REQUIRED_MARKER } from '../PatientInfo/constants';
import PatientInfo from '../PatientInfo/components/PatientInfo';
import AddressWithRow from './AddressWithRow';
import PhoneInfoWithRow from './PhoneInfoWithRow';
import styles from './EditContactInfo.module.scss';

interface PutPatientResponse {
	putPatient: TokenResponse;
}

interface EditContactInfoProps {
	readonly patient?: Patient;
	readonly setPatient?: (patient: Patient) => void;
	readonly onCancel?: () => void;
}

const EditContactInfo: React.FC<EditContactInfoProps> = ({
	patient: patientProp,
	setPatient: setPatientProp,
	onCancel,
}) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { setAlert } = useAlert();
	const { setJWT } = useWorkflowJWT();
	const isMobile = useIsMobile();
	const formCardRef = useRef<HTMLDivElement>(null);
	
	// Use patient from store if not provided as prop
	const { patient: patientFromStore, setPatient: setPatientInStore } = usePatient();
	const patient = patientProp || patientFromStore;
	const setPatient = setPatientProp || setPatientInStore;

	const [putPatient, { loading: putPatientLoading }] =
		useMutation<PutPatientResponse>(PUT_PATIENT);

	const { refetch: refetchPatientData } = usePatientQuery();

	const initialPatientState: Patient = {
		...patient,
		phone: {
			...patient.phone,
			homePhone: convertPhoneToUX(patient.phone.homePhone),
			mobilePhone: convertPhoneToUX(patient.phone.mobilePhone),
		},
	};

	const [patientInfo, setPatientInfo] = useState<Patient>(initialPatientState);

	const [errorsState, setErrorsState] = useState<ErrorsState>({
		email: '',
		phoneNumber: '',
		postalCode: '',
		consentToCall: '',
		consentToText: '',
	});

	useEffect(() => {
		setPatientInfo(initialPatientState);
	}, [patient]);

	const setPatientInfoVal = (prop: string, value: any) => {
		return setPatientInfo((prevPersonalInfo) => ({
			...prevPersonalInfo,
			info: {
				...prevPersonalInfo.info,
				[prop]: value,
			},
		}));
	};

	const setPhoneVal = (prop: string, value: any) => {
		return setPatientInfo((prevPersonalInfo) => ({
			...prevPersonalInfo,
			phone: {
				...prevPersonalInfo.phone,
				[prop]: value,
			},
		}));
	};

	const setAddressVal = (prop: string, value: any) => {
		return setPatientInfo((prevPersonalInfo) => ({
			...prevPersonalInfo,
			address: {
				...prevPersonalInfo.address,
				[prop]: value,
			},
		}));
	};

	const { address, info, phone } = patientInfo;
	const input: PutPatientInput = {
		address: {
			city: cleanString(address.city).toUpperCase(),
			country: cleanString(address.country),
			line: cleanString(address.line),
			postalCode: cleanString(address.postalCode),
			state: address.state,
			unit: cleanString(address.unit),
		},
		demographics: patient.demographics,
		id: patient.id,
		info: {
			birthDate: patient.info.birthDate,
			email: formatEmail(info.email),
			firstName: cleanString(info.firstName),
			firstNameUsed: cleanString(info.firstNameUsed),
			lastName: cleanString(info.lastName),
		},
		phone: {
			consentToCall: phone.consentToCall === PhoneConsent.Yes,
			consentToText: phone.consentToText === PhoneConsent.Yes,
			homePhone: convertPhoneToFHIR(phone.homePhone),
			mobilePhone: convertPhoneToFHIR(phone.mobilePhone),
			phoneType: phone.phoneType,
		},
		sogi: patient.sogi,
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const errorStateFields = Object.keys(errorsState).filter(
			(key) => errorsState[key] !== ''
		);
		if (errorStateFields.length > 0) {
			const errorId = errorStateFields[0];
			if (errorId) {
				scrollToElement(errorId, 'center', 'nearest');
			}
			return;
		}

		try {
			const { data } = await putPatient({
				onCompleted: () => {
					refetchPatientData();
				},
				update: (cache) => {
					cache.evict({ fieldName: 'patientInfo' });
				},
				variables: { input },
			});
			if (data?.putPatient?.token) {
				setJWT(data.putPatient.token);
				setPatient({
					...patientInfo,
					phone: {
						...patientInfo.phone,
						homePhone: input.phone.homePhone,
						mobilePhone: input.phone.mobilePhone,
					},
				});
				if (onCancel) {
					onCancel();
				} else {
					navigate(RoutePath.Profile);
				}
			} else {
				setAlert({}, 'Missing token');
			}
		} catch (err) {
			setAlert({}, err);
		}
	};

	const handleCancel = () => {
		if (onCancel) {
			onCancel();
		} else {
			navigate(RoutePath.Profile);
		}
	};

	return (
		<div className={styles.container} ref={formCardRef} tabIndex={0}>
			{!onCancel && (
				<div className={styles.header}>
					<LinkButton
						to={RoutePath.Profile}
						styleAs="text"
						className={styles.cancelLink}
					>
						{t('CANCEL')}
					</LinkButton>
				</div>
			)}
			
			{!onCancel && (
				<Heading tag="h1" variant="page" className={styles.pageTitle}>
					Edit {t('CONTACT_INFORMATION')}
				</Heading>
			)}
			
			{onCancel && (
				<div className={styles.editButtonContainer}>
					<button
						type="button"
						onClick={handleCancel}
						className={styles.cancelButton}
					>
						<Close />
						{t('CANCEL')}
					</button>
				</div>
			)}
			
			<Signpost type="info" className={styles.signpost}>
				{REQUIRED_MARKER} {t('REQUIRED_FIELD_SIGNPOST')}
			</Signpost>
			
			<form onSubmit={handleSubmit}>
				<div className={styles.formSection}>
					<PatientInfo
						info={patientInfo.info}
						errorsState={errorsState}
						setErrorsState={setErrorsState}
						setVal={setPatientInfoVal}
					/>
					<PhoneInfoWithRow
						phoneInfo={patientInfo.phone}
						errorsState={errorsState}
						setErrorsState={setErrorsState}
						setVal={setPhoneVal}
					/>
					<AddressWithRow
						address={patientInfo.address}
						errorsState={errorsState}
						setErrorsState={setErrorsState}
						setVal={setAddressVal}
					/>
				</div>
				
				<div className={styles.formSection}>
					<Heading tag="h2" className={styles.sectionTitle}>
						{t('EMERGENCY_CONTACT')}
					</Heading>
					{/* Emergency contact fields would go here */}
				</div>
				
				<div className={styles.buttonContainer}>
					<Button
						variant="solid-dark"
						fullWidth={isMobile}
						size="large"
						type="submit"
						disabled={putPatientLoading}
						showLoadingSpinner={putPatientLoading}
					>
						{t('SAVE')}
					</Button>
					<Button
						variant="outline"
						fullWidth={isMobile}
						size="large"
						onClick={() => navigate(RoutePath.Profile)}
					>
						{t('CANCEL')}
					</Button>
				</div>
			</form>
		</div>
	);
};

export default EditContactInfo;
