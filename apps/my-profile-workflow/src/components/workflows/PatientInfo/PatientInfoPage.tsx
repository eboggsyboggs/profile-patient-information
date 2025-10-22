import { useMutation } from '@apollo/client';
import useIsMobile from '@athena/spark/useIsMobile';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
	cleanString,
	convertDateToFHIR,
	convertDateToUX,
	convertPhoneToFHIR,
	convertPhoneToUX,
	formatEmail,
} from '~lib/format';
import {
	invalidPatientInfoPage1Fields,
	invalidPatientInfoPage2Fields,
} from '~lib/invalidFields';
import { scrollToElement } from '~lib/misc';
import PUT_PATIENT from '~mutations/patient';
import { AmplitudeButton } from '~shared/buttons/Amplitude';
import usePatientQuery from '~shared/hooks/usePatientQuery';
import FormCard from '~shared/misc/FormCard';
import useAlert from '~shared/stores/useAlert';
import useWorkflowJWT from '~shared/stores/useWorkflowJWT';
import {
	ErrorsState,
	Patient,
	PhoneConsent,
	PutPatientInput,
	TokenResponse,
} from '~types/shared';
import styles from './PatientInfoPage.module.scss';
import DemographicsCard from './components/DemographicsCard';
import PatientInfoCard from './components/PatientInfoCard';

interface PutPatientResponse {
	putPatient: TokenResponse;
}

interface PatientInfoPageProps {
	readonly patient: Patient;
	readonly setPatient: (patient: Patient) => void;
}

export const RACE_FIELD = 'races';
export const ETHNICITY_FIELD = 'ethnicities';
const MULTISELECT_FIELDS = [RACE_FIELD, ETHNICITY_FIELD];

const PatientInfoPage = ({
	patient,
	setPatient,
}: PatientInfoPageProps): JSX.Element => {
	const [page, setPage] = useState(1);
	// input JWT:payments breaks things
	// output JWT: payments breaks things
	const { t } = useTranslation();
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
		phone: {
			...patient.phone,
			homePhone: convertPhoneToUX(patient.phone.homePhone),
			mobilePhone: convertPhoneToUX(patient.phone.mobilePhone),
		},
	};

	const [patientInfo, setPatientInfo] = useState<Patient>(initialPatientState);

	const [errorsState, setErrorsState] = useState<ErrorsState>({
		birthDate: '',
		consentToCall: '',
		consentToText: '',
		email: '',
		phoneNumber: '',
		postalCode: '',
	});

	const errorStateFields = Object.keys(errorsState).filter(
		(key) => errorsState[key] !== ''
	);
	const invalidPage1Fields = invalidPatientInfoPage1Fields(patientInfo);
	const invalidPage2Fields = invalidPatientInfoPage2Fields(patientInfo);

	const page1ErrorsExist =
		!!invalidPage1Fields.length || !!errorStateFields.length;
	const page2ErrorsExist = !!invalidPage2Fields.length;

	// const noChanges = () =>
	// 	objectsMatch(initialPatientState.info, patientInfo.info) &&
	// 	objectsMatch(initialPatientState.address, patientInfo.address) &&
	// 	objectsMatch(initialPatientState.phone, patientInfo.phone) &&
	// 	objectsMatch(initialPatientState.demographics, patientInfo.demographics) &&
	// 	objectsMatch(initialPatientState.sogi, patientInfo.sogi);

	useEffect(() => {
		setPatientInfo(initialPatientState);
	}, [patient]);

	const { address, demographics, info, phone, sogi } = patientInfo;
	const input: PutPatientInput = {
		address: {
			city: cleanString(address.city).toUpperCase(),
			country: cleanString(address.country),
			line: cleanString(address.line),
			postalCode: cleanString(address.postalCode),
			state: address.state,
			unit: cleanString(address.unit),
		},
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
		sogi: {
			gender: sogi.gender,
			genderOther: cleanString(sogi.genderOther),
			orientation: sogi.orientation,
			orientationOther: cleanString(sogi.orientationOther),
			pronouns: sogi.pronouns,
			sex: sogi.sex,
		},
	};

	const triggerErrors = (invalidFields: string[]) => {
		// Need to check radio groups on submit since onBlur they would have been filled
		if (invalidPage1Fields.includes('consentToCall'))
			setErrorsState((prevErrorsState: ErrorsState) => ({
				...prevErrorsState,
				consentToCall: t('REQUIRED_FIELD_SPECIFIC', {
					field: t('CONSENT_TO_CALL'),
				}),
			}));
		if (invalidPage1Fields.includes('consentToText'))
			setErrorsState((prevErrorsState: ErrorsState) => ({
				...prevErrorsState,
				consentToText: t('REQUIRED_FIELD_SPECIFIC', {
					field: t('CONSENT_TO_TEXT'),
				}),
			}));

		invalidFields.forEach((errorId) => {
			// MultiSelect fields (including TypeaheadSelect) are structured differently
			if (MULTISELECT_FIELDS.includes(errorId)) {
				const $select = document.querySelector(
					`#${errorId} input`
				) as HTMLElement;
				$select?.focus();
				$select?.blur();
			} else {
				document.getElementById(errorId)?.focus();
				document.getElementById(errorId)?.blur();
				const inputEl = document
					.getElementById(errorId)
					?.querySelector('input');
				if (inputEl) {
					inputEl?.focus();
					inputEl?.blur();
				}
			}
		});
		// Refocus submit button so that we get the 'smooth' behavior
		document.getElementById('submitButton')?.focus();

		// Now scroll to the first error in the array
		const errorId = invalidFields[0];
		if (errorId) {
			scrollToElement(errorId, 'center', 'nearest');
		} else {
			// logger('Invalid fields, no errorId');
		}
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (page === 1) {
			if (page1ErrorsExist) {
				triggerErrors(invalidPage1Fields);
				return;
			}
			setPage(2);
			window.scrollTo({ top: 0 });
			formCardRef.current?.focus();

			return;
		}

		if (page2ErrorsExist) {
			return triggerErrors(invalidPage2Fields);
		}

		try {
			const { data } = await putPatient({
				onCompleted: () => {
					// Refetch after update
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
					phone: {
						...patientInfo.phone,
						homePhone: input.phone.homePhone,
						mobilePhone: input.phone.mobilePhone,
					},
				});
				// navigate(getNextSectionRoute());
			} else {
				setAlert({}, 'Missing token');
			}
		} catch (err) {
			setAlert({}, err);
		}
	};

	return (
		<>
			{/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
			<div ref={formCardRef} tabIndex={0}>
				<FormCard
					showRequiredFieldSignpost
					header={{
						children:
							page === 1 ? (
								t('CONTACT_INFO')
							) : (
								<>
									<div>{t('DEMOGRAPHICS')}</div>
									<p className='demographicsCopy'>{t('DEMOGRAPHICS_INFO')}</p>
								</>
							),
					}}
					onSubmit={handleSubmit}
					body={
						<>
							<PatientInfoCard
								patientInfo={patientInfo}
								setPatientInfo={setPatientInfo}
								setErrorsState={setErrorsState}
								errorsState={errorsState}
							/>
							<DemographicsCard
								patientInfo={patientInfo}
								setPatientInfo={setPatientInfo}
							/>
						</>
					}
					footer={{
						buttonLeft: page === 2 && (
							<AmplitudeButton
								action='Previous'
								className={styles.submitButton}
								onClick={() => {
									setPage(1);
									window.scrollTo({ top: 0 });
									formCardRef.current?.focus();
								}}
								fullWidth={isMobile}
								size='large'
								variant='outline'>
								{t('PREVIOUS')}
							</AmplitudeButton>
						),
						buttonRight: (
							<AmplitudeButton
								action={'Continue'}
								properties={{
									'Common::NextSection': t('NEXT'),
								}}
								className={styles.submitButton}
								variant='solid-dark'
								fullWidth={isMobile}
								size='large'
								type='submit'
								disabled={putPatientLoading}
								showLoadingSpinner={putPatientLoading}>
								{t('CONTINUE')}
							</AmplitudeButton>
						),
					}}
				/>
			</div>
		</>
	);
};

export default PatientInfoPage;
