import {
	birthDateValidator,
	emailValidator,
	phoneNumberValidator,
} from '~shared/inputs/util/validators';
import type {
	Address,
	Demographics,
	Patient,
	PatientInfo,
	Phone,
	Sogi,
} from '~types/shared';
import { HomePhone, MobilePhone } from '~types/shared';
import {
	genderIdentityOtherCode,
	genderIdentityOtherCodeOld,
	hispanicOrLatino,
	orientationOtherCode,
} from '~workflows/PatientInfo/constants';
import postalCodeValidator from '~workflows/PatientInfo/validators';

export interface InvalidFields {
	[key: string]: boolean;
}

export const patientInfoInvalidFields = ({
	birthDate,
	email,
	disableEmail,
	disableFirstName,
	disableLastName,
	firstName,
	lastName,
	noEmail,
}: PatientInfo): string[] => {
	const emailDisabled = disableEmail || noEmail;
	const invalidFields: InvalidFields = {
		birthDate: birthDate === '' || !!birthDateValidator(birthDate),
		email: !emailDisabled && !!emailValidator(email),
		firstName: firstName === '' && !disableFirstName,
		lastName: lastName === '' && !disableLastName,
	};
	return Object.keys(invalidFields).filter((field) => invalidFields[field]);
};

export const phoneInvalidFields = ({
	consentToCall,
	consentToText,
	homePhone,
	mobilePhone,
	phoneType,
}: Phone): string[] => {
	const invalidHomePhone =
		homePhone === '' || !!phoneNumberValidator(homePhone);
	const invalidMobilePhone =
		mobilePhone === '' || !!phoneNumberValidator(mobilePhone);
	const invalidFields: InvalidFields = {
		consentToCall: phoneType === MobilePhone && consentToCall === '',
		consentToText: phoneType === MobilePhone && consentToText === '',
		phoneType: phoneType === '',
		primaryPhone:
			phoneType === HomePhone ? invalidHomePhone : invalidMobilePhone,
	};
	return Object.keys(invalidFields).filter((field) => invalidFields[field]);
};

export const addressInvalidFields = ({
	city,
	line,
	postalCode,
	state,
}: Address): string[] => {
	const invalidFields: InvalidFields = {
		city: city === '',
		line: line === '',
		postalCode: postalCode === '' || !!postalCodeValidator(postalCode),
		state: state === '',
	};
	return Object.keys(invalidFields).filter((field) => invalidFields[field]);
};

export const demographicsInvalidFields = ({
	declineEthnicity,
	declineLanguage,
	declineRace,
	ethnicities,
	ethnicityGroup,
	language,
	maritalStatus,
	races,
}: Demographics): string[] => {
	const invalidFields: InvalidFields = {
		ethnicities:
			!declineEthnicity &&
			ethnicityGroup === hispanicOrLatino &&
			!ethnicities?.length,
		ethnicityGroup: !declineEthnicity && ethnicityGroup === '',
		language: !declineLanguage && language === '',
		maritalStatus: maritalStatus === '',
		races: !declineRace && !races?.length,
	};
	return Object.keys(invalidFields).filter((field) => invalidFields[field]);
};

export const sogiInvalidFields = ({
	gender,
	genderOther,
	orientation,
	orientationOther,
}: Sogi): string[] => {
	const invalidFields: InvalidFields = {
		genderOther:
			(gender === genderIdentityOtherCode ||
				gender === genderIdentityOtherCodeOld) &&
			genderOther === '',
		orientationOther:
			orientation === orientationOtherCode && orientationOther === '',
	};
	return Object.keys(invalidFields).filter((field) => invalidFields[field]);
};

export const invalidPatientInfoPage1Fields = (patient: Patient): string[] => {
	return [
		...patientInfoInvalidFields(patient.info),
		...phoneInvalidFields(patient.phone),
		...addressInvalidFields(patient.address),
	];
};

export const invalidPatientInfoPage2Fields = (patient: Patient): string[] => {
	return [
		...demographicsInvalidFields(patient.demographics),
		...sogiInvalidFields(patient.sogi),
	];
};
