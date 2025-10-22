import type { MockedResponse } from '@apollo/client/testing';
import PUT_PATIENT from '~mutations/patient';
import GET_PATIENT from '~queries/patient';
import type { Patient, PutPatientInput } from '~types/shared';
import { MobilePhone, PhoneConsent } from '~types/shared';
import { hispanicOrLatino } from '~workflows/PatientInfo/constants';

export const mockPatientId = '432-15';

export const MockPatient: Patient = {
	address: {
		city: 'AUSTIN',
		country: 'USA',
		line: '800 W Cesar Chavez St',
		postalCode: '78701-1111',
		state: 'TX',
		unit: 'Unit 1',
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
	id: mockPatientId,
	info: {
		birthDate: '1956-12-05',
		disableEmail: true,
		disableFirstName: true,
		disableLastName: true,
		email: 'bruno@batmanrox.io',
		firstName: 'Bruno',
		firstNameUsed: 'Batman',
		lastName: 'Wayne',
		middleName: 'Thomas',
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
		pronouns: 'she/her',
		sex: 'UNK',
	},
};

// none in phone consent is used to handle a non-null
// string prop error...RadioGroup doesn't handle booleans
// as values so I had to improvise
export const EmptyPatient: Patient = {
	address: {
		city: '',
		country: '',
		line: '',
		postalCode: '',
		state: '',
		unit: '',
	},
	demographics: {
		declineEthnicity: false,
		declineLanguage: false,
		declineRace: false,
		ethnicities: [],
		ethnicityGroup: '',
		language: '',
		maritalStatus: '',
		races: [],
	},
	id: '',
	info: {
		birthDate: '',
		disableEmail: false,
		disableFirstName: false,
		disableLastName: false,
		email: '',
		firstName: '',
		firstNameUsed: '',
		lastName: '',
		middleName: '',
		noEmail: false,
		ssn: '',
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
		gender: '',
		genderOther: '',
		orientation: '',
		orientationOther: '',
		pronouns: '',
		sex: '',
	},
};

export const MockPutPatient: PutPatientInput = {
	address: {
		city: 'AUSTIN',
		country: 'USA',
		line: '800 W Cesar Chavez St',
		postalCode: '78701',
		state: 'TX',
		unit: 'Unit 1',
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
	id: mockPatientId,
	info: {
		birthDate: '1956-12-05',
		email: 'bruno@batmanrox.io',
		firstName: 'Bruno',
		firstNameUsed: 'Batman',
		lastName: 'Wayne',
	},
	phone: {
		consentToCall: true,
		consentToText: false,
		homePhone: '6615139222',
		mobilePhone: '6617137322',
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
};

export const GET_PATIENT_MOCK: MockedResponse = {
	request: { query: GET_PATIENT },
	result: {
		data: {
			getPatient: MockPatient,
		},
	},
};

export const PUT_PATIENT_MOCK: MockedResponse = {
	request: {
		query: PUT_PATIENT,
		variables: { input: MockPutPatient as PutPatientInput },
	},
	result: { data: { putPatient: { token: 'Fake JWT 12345' } } },
};

export default MockPatient;
