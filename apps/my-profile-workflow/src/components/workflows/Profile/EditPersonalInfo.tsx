import { useMutation } from '@apollo/client';
import Close from '@athena/spark/icons/Close';
import useIsMobile from '@athena/spark/useIsMobile';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
	cleanString,
	convertDateToFHIR,
	convertDateToUX,
} from '~lib/format';
import { scrollToElement } from '~lib/misc';
import PUT_PATIENT from '~mutations/patient';
import { RoutePath } from '~routes';
import { AmplitudeButton } from '~shared/buttons/Amplitude';
import LinkButton from '~shared/buttons/LinkButton';
import usePatientQuery from '~shared/hooks/usePatientQuery';
import FormCard from '~shared/misc/FormCard';
import useAlert from '~shared/stores/useAlert';
import usePatient from '~shared/stores/usePatient';
import useWorkflowJWT from '~shared/stores/useWorkflowJWT';
import {
	ErrorsState,
	Patient,
	PutPatientInput,
	TokenResponse,
} from '~types/shared';
import DemographicsCard from '../PatientInfo/components/DemographicsCard';
import PatientInfo from '../PatientInfo/components/PatientInfo';

interface PutPatientResponse {
	putPatient: TokenResponse;
}

interface EditPersonalInfoProps {
	readonly patient?: Patient;
	readonly setPatient?: (patient: Patient) => void;
	readonly onCancel?: () => void;
}

const EditPersonalInfo: React.FC<EditPersonalInfoProps> = ({
	patient: patientProp,
	setPatient: setPatientProp,
	onCancel,
}) => {
	const { patient: patientFromStore, setPatient: setPatientInStore } = usePatient();
	const patient = patientProp || patientFromStore;
	const setPatient = setPatientProp || setPatientInStore;
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { setAlert } = useAlert();
	const { setJWT } = useWorkflowJWT();
	const isMobile = useIsMobile();
	const formCardRef = useRef<HTMLDivElement>(null);

	const [putPatient, { loading: putPatientLoading }] =
		useMutation<PutPatientResponse>(PUT_PATIENT);

	const { refetch: refetchPatientData } = usePatientQuery();

	const initialPatientState: Patient = {
		...patient,
		info: {
			...patient.info,
			birthDate: patient.info.birthDate
				? convertDateToUX(patient.info.birthDate)
				: '',
		},
	};

	const [patientInfo, setPatientInfo] = useState<Patient>(initialPatientState);

	const [errorsState, setErrorsState] = useState<ErrorsState>({
		birthDate: '',
		email: '',
	});

	useEffect(() => {
		setPatientInfo(initialPatientState);
	}, [patient]);

	const { demographics, info, sogi, phone } = patientInfo;
	const input: PutPatientInput = {
		address: patient.address,
		demographics: {
			declineEthnicity: demographics.declineEthnicity,
			declineLanguage: demographics.declineLanguage,
			declineRace: demographics.declineRace,
			ethnicities: demographics.ethnicities,
			ethnicityGroup: demographics.ethnicityGroup,
			language: demographics.language,
			maritalStatus: demographics.maritalStatus,
			races: demographics.races,
		},
		id: patient.id,
		info: {
			birthDate: info.birthDate ? convertDateToFHIR(info.birthDate) : '',
			email: patient.info.email,
			firstName: cleanString(info.firstName),
			firstNameUsed: cleanString(info.firstNameUsed),
			lastName: cleanString(info.lastName),
		},
		phone: {
			consentToCall: phone.consentToCall === 'yes',
			consentToText: phone.consentToText === 'yes',
			homePhone: phone.homePhone,
			mobilePhone: phone.mobilePhone,
			phoneType: phone.phoneType,
		},
		sogi: {
			gender: sogi.gender,
			genderOther: cleanString(sogi.genderOther),
			orientation: sogi.orientation,
			orientationOther: cleanString(sogi.orientationOther),
			pronouns: sogi.pronouns,
			sex: sogi.sex,
		},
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
					info: {
						...patientInfo.info,
						birthDate: input.info.birthDate,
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

	const setPatientInfoVal = (prop: string, value: any) => {
		return setPatientInfo((prevPersonalInfo) => ({
			...prevPersonalInfo,
			info: {
				...prevPersonalInfo.info,
				[prop]: value,
			},
		}));
	};

	return (
		<div ref={formCardRef} tabIndex={0}>
			{onCancel && (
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
			)}
			<FormCard
				showRequiredFieldSignpost
				{...(!onCancel && {
					header: {
						children: (
							<>
								<LinkButton
									to={RoutePath.Profile}
									styleAs="text"
								>
									← {t('BACK_TO_PROFILE')}
								</LinkButton>
								<div>{t('PERSONAL_INFORMATION')}</div>
								<p className="demographicsCopy">{t('DEMOGRAPHICS_INFO')}</p>
							</>
						),
					},
				})}
				onSubmit={handleSubmit}
				body={
					<>
						<PatientInfo
							info={patientInfo.info}
							errorsState={errorsState}
							setErrorsState={setErrorsState}
							setVal={setPatientInfoVal}
						/>
						<DemographicsCard
							patientInfo={patientInfo}
							setPatientInfo={setPatientInfo}
						/>
					</>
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
							disabled={putPatientLoading}
							showLoadingSpinner={putPatientLoading}
						>
							{t('SAVE')}
						</AmplitudeButton>
					),
				}}
			/>
		</div>
	);
};

export default EditPersonalInfo;
