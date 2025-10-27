import { useMutation } from '@apollo/client';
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
import useWorkflowJWT from '~shared/stores/useWorkflowJWT';
import {
	ErrorsState,
	Patient,
	PutPatientInput,
	TokenResponse,
} from '~types/shared';
import DemographicsCard from '../PatientInfo/components/DemographicsCard';

interface PutPatientResponse {
	putPatient: TokenResponse;
}

interface EditPersonalInfoProps {
	readonly patient: Patient;
	readonly setPatient: (patient: Patient) => void;
}

const EditPersonalInfo: React.FC<EditPersonalInfoProps> = ({
	patient,
	setPatient,
}) => {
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
				navigate(RoutePath.Profile);
			} else {
				setAlert({}, 'Missing token');
			}
		} catch (err) {
			setAlert({}, err);
		}
	};

	return (
		<div ref={formCardRef} tabIndex={0}>
			<FormCard
				showRequiredFieldSignpost
				header={{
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
				}}
				onSubmit={handleSubmit}
				body={
					<DemographicsCard
						patientInfo={patientInfo}
						setPatientInfo={setPatientInfo}
					/>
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
