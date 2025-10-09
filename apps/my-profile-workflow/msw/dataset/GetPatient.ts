import MockPatient from '~mocks/patient';
import type { Patient } from '~types/shared';
import { MobilePhone, PhoneConsent } from '~types/shared';
import { hispanicOrLatino } from '~workflows/PatientInfo/constants';
import { MockGraphQLDataSet, MockGraphQLResult } from '.';

const yoda: MockGraphQLResult<{ getPatient: Patient }> = {
	data: {
		getPatient: {
			address: {
				city: 'AUSTIN',
				country: 'USA',
				line: '300 S. Lamar Blvd',
				postalCode: '78701',
				state: 'TX',
				unit: 'Unit 303',
			},
			demographics: {
				declineEthnicity: false,
				declineLanguage: false,
				declineRace: false,
				ethnicities: ['2148-5'],
				ethnicityGroup: hispanicOrLatino,
				language: 'en',
				maritalStatus: 'T',
				races: ['1004-1'],
			},
			id: '432-15',
			info: {
				birthDate: '1987-11-13',
				disableEmail: false,
				disableFirstName: false,
				disableLastName: false,
				email: 'yoda@batmanrox.io',
				firstName: 'Yoda',
				firstNameUsed: 'Yoda',
				lastName: 'Mueller',
				middleName: 'Stanley',
				noEmail: false,
				ssn: '123456789',
				suffix: 'JD',
			},
			phone: {
				consentToCall: PhoneConsent.Yes,
				consentToText: PhoneConsent.No,
				homePhone: '6615139222',
				mobilePhone: '6617137322',
				phoneType: MobilePhone,
			},
			sogi: {
				gender: 'male',
				genderOther: '',
				orientation: '20430005',
				orientationOther: '',
				pronouns: 'he/him',
				sex: 'UNK',
			},
		},
	},
};

const babyYoda: MockGraphQLResult<{ getPatient: Patient }> = {
	data: {
		getPatient: {
			address: {
				city: 'AUSTIN',
				country: 'USA',
				line: '300 S. Lamar Blvd',
				postalCode: '78701',
				state: 'TX',
				unit: 'Unit 303',
			},
			demographics: {
				declineEthnicity: false,
				declineLanguage: false,
				declineRace: false,
				ethnicities: ['2148-5'],
				ethnicityGroup: hispanicOrLatino,
				language: 'en',
				maritalStatus: 'T',
				races: ['1004-1'],
			},
			id: '432-14',
			info: {
				birthDate: '2010-11-13',
				disableEmail: false,
				disableFirstName: false,
				disableLastName: false,
				email: 'babyYoda@batmanrox.io',
				firstName: 'Baby Yoda',
				firstNameUsed: 'Baby Yoda',
				lastName: 'Mueller',
				middleName: '',
				noEmail: false,
				ssn: '123456789',
				suffix: '',
			},
			phone: {
				consentToCall: PhoneConsent.Yes,
				consentToText: PhoneConsent.No,
				homePhone: '6615139222',
				mobilePhone: '6617137322',
				phoneType: MobilePhone,
			},
			sogi: {
				gender: 'male',
				genderOther: '',
				orientation: '20430005',
				orientationOther: '',
				pronouns: 'he/him',
				sex: 'UNK',
			},
		},
	},
};

const chewie: MockGraphQLResult<{ getPatient: Patient }> = {
	data: {
		getPatient: {
			address: {
				city: 'AUSTIN',
				country: 'USA',
				line: '300 S. Lamar Blvd',
				postalCode: '78701',
				state: 'TX',
				unit: 'Unit 303',
			},
			demographics: {
				declineEthnicity: false,
				declineLanguage: false,
				declineRace: false,
				ethnicities: ['2148-5'],
				ethnicityGroup: hispanicOrLatino,
				language: '',
				maritalStatus: 'T',
				races: ['1004-1'],
			},
			id: '432-13',
			info: {
				birthDate: '2010-11-13',
				disableEmail: false,
				disableFirstName: false,
				disableLastName: false,
				email: '',
				firstName: 'Chewie',
				firstNameUsed: 'Aaurrarrrgghh',
				lastName: 'Jones',
				middleName: '',
				noEmail: false,
				ssn: '123456789',
				suffix: '',
			},
			phone: {
				consentToCall: '',
				consentToText: '',
				homePhone: '',
				mobilePhone: '',
				phoneType: MobilePhone,
			},
			sogi: {
				gender: 'male',
				genderOther: '',
				orientation: '20430005',
				orientationOther: '',
				pronouns: 'she/her',
				sex: 'UNK',
			},
		},
	},
};

const noEmail: MockGraphQLResult<{ getPatient: Patient }> = {
	data: {
		getPatient: {
			...MockPatient,
			info: {
				...MockPatient.info,
				disableEmail: false,
				email: '',
			},
		},
	},
};

export const GetPatient: MockGraphQLDataSet<{ getPatient: Patient }> = {
	babyYoda,
	chewie,
	noEmail,
	yoda,
};
