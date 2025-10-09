import { convertDateToUX, convertPhoneToUX } from '~lib/format';
import testPatient from '~mocks/patient';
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
	orientationOtherCode,
} from '~workflows/PatientInfo/constants';
import {
	addressInvalidFields,
	demographicsInvalidFields,
	invalidPatientInfoPage1Fields,
	invalidPatientInfoPage2Fields,
	patientInfoInvalidFields,
	phoneInvalidFields,
	sogiInvalidFields,
} from './invalidFields';

const patient: Patient = {
	...testPatient,
	info: {
		...testPatient.info,
		birthDate: testPatient.info.birthDate
			? convertDateToUX(testPatient.info.birthDate)
			: '',
	},
	phone: {
		...testPatient.phone,
		homePhone: convertPhoneToUX(testPatient.phone.homePhone),
		mobilePhone: convertPhoneToUX(testPatient.phone.mobilePhone),
	},
};

describe('Put Patient Fields Validation', () => {
	test('valid patient fields for page 1', () => {
		const thisPatient = { ...patient };
		expect(invalidPatientInfoPage1Fields(thisPatient).length).toBe(0);
	});

	test('valid patient fields for page 2', () => {
		const thisPatient = { ...patient };
		expect(invalidPatientInfoPage2Fields(thisPatient).length).toBe(0);
	});
});

describe('Patient Info Fields Validation', () => {
	test('valid personal info fields', () => {
		const info: PatientInfo = { ...patient.info };
		expect(patientInfoInvalidFields(info).length).toBe(0);
	});

	test('invalid personal info field: no birthDate', () => {
		const info: PatientInfo = { ...patient.info, birthDate: '' };
		expect(patientInfoInvalidFields(info).length).toBe(1);
	});

	test('invalid personal info field: no email', () => {
		const info: PatientInfo = {
			...patient.info,
			disableEmail: false,
			email: '',
		};
		expect(patientInfoInvalidFields(info).length).toBe(1);
	});

	test('invalid personal info field: no firstName', () => {
		const info: PatientInfo = {
			...patient.info,
			disableFirstName: false,
			firstName: '',
		};
		expect(patientInfoInvalidFields(info).length).toBe(1);
	});

	test('invalid personal info field: no birthDate', () => {
		const info: PatientInfo = {
			...patient.info,
			disableLastName: false,
			lastName: '',
		};
		expect(patientInfoInvalidFields(info).length).toBe(1);
	});
});

describe('Phone Fields Validation', () => {
	test('valid phone fields', () => {
		const phone: Phone = { ...patient.phone };
		expect(phoneInvalidFields(phone).length).toBe(0);
	});

	test('valid phone field: no consent for home phone', () => {
		const phone: Phone = {
			...patient.phone,
			consentToCall: '',
			consentToText: '',
			phoneType: HomePhone,
		};
		expect(phoneInvalidFields(phone).length).toBe(0);
	});

	test('invalid phone field: consentToCall', () => {
		const phone: Phone = {
			...patient.phone,
			consentToCall: '',
			phoneType: MobilePhone,
		};
		expect(phoneInvalidFields(phone).length).toBe(1);
	});

	test('invalid phone field: consentToText', () => {
		const phone: Phone = {
			...patient.phone,
			consentToText: '',
			phoneType: MobilePhone,
		};
		expect(phoneInvalidFields(phone).length).toBe(1);
	});

	test('invalid phone field: homePhone', () => {
		const phone: Phone = {
			...patient.phone,
			homePhone: '',
			phoneType: HomePhone,
		};
		expect(phoneInvalidFields(phone).length).toBe(1);
	});

	test('invalid phone field: mobilePhone', () => {
		const phone: Phone = {
			...patient.phone,
			mobilePhone: '',
			phoneType: MobilePhone,
		};
		expect(phoneInvalidFields(phone).length).toBe(1);
	});

	test('invalid phone field: phoneType', () => {
		const phone: Phone = {
			...patient.phone,
			phoneType: '',
		};
		expect(phoneInvalidFields(phone).length).toBe(1);
	});
});

describe('Address Fields Validation', () => {
	test('valid address fields', () => {
		const address: Address = { ...patient.address };
		expect(addressInvalidFields(address).length).toBe(0);
	});

	test('invalid address field: line', () => {
		const address: Address = { ...patient.address, line: '' };
		expect(addressInvalidFields(address).length).toBe(1);
	});

	test('invalid address field: city', () => {
		const address: Address = { ...patient.address, city: '' };
		expect(addressInvalidFields(address).length).toBe(1);
	});

	test('invalid address field: state', () => {
		const address: Address = { ...patient.address, state: '' };
		expect(addressInvalidFields(address).length).toBe(1);
	});

	test('invalid address field: postalCode', () => {
		const address: Address = { ...patient.address, postalCode: '' };
		expect(addressInvalidFields(address).length).toBe(1);
	});
});

describe('Demographics Fields Validation', () => {
	test('valid demographics fields', () => {
		const demographics: Demographics = { ...patient.demographics };
		expect(demographicsInvalidFields(demographics).length).toBe(0);
	});

	test('invalid demographics field: ethnicity', () => {
		const demographics: Demographics = {
			...patient.demographics,
			declineEthnicity: false,
			ethnicities: [],
		};
		expect(demographicsInvalidFields(demographics).length).toBe(1);
	});

	test('invalid demographics field: ethnicityGroup', () => {
		const demographics: Demographics = {
			...patient.demographics,
			declineEthnicity: false,
			ethnicityGroup: '',
		};
		expect(demographicsInvalidFields(demographics).length).toBe(1);
	});

	test('invalid demographics field: language', () => {
		const demographics: Demographics = {
			...patient.demographics,
			declineLanguage: false,
			language: '',
		};
		expect(demographicsInvalidFields(demographics).length).toBe(1);
	});

	test('invalid demographics field: maritalStatus', () => {
		const demographics: Demographics = {
			...patient.demographics,
			maritalStatus: '',
		};
		expect(demographicsInvalidFields(demographics).length).toBe(1);
	});

	test('invalid demographics field: races', () => {
		const demographics: Demographics = {
			...patient.demographics,
			declineRace: false,
			races: [],
		};
		expect(demographicsInvalidFields(demographics).length).toBe(1);
	});
});

describe('Sogi Fields Validation', () => {
	test('valid sogi fields', () => {
		const sogi: Sogi = { ...patient.sogi };
		expect(sogiInvalidFields(sogi).length).toBe(0);
	});

	test('invalid sogi field: genderOther', () => {
		const sogi: Sogi = {
			...patient.sogi,
			gender: genderIdentityOtherCode,
			genderOther: '',
		};
		expect(sogiInvalidFields(sogi).length).toBe(1);
	});

	test('invalid sogi field: orientationOther', () => {
		const sogi: Sogi = {
			...patient.sogi,
			orientation: orientationOtherCode,
			orientationOther: '',
		};
		expect(sogiInvalidFields(sogi).length).toBe(1);
	});
});
