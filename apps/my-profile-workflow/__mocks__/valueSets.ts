import type { MockedResponse } from '@apollo/client/testing';
import { GET_VALUE_SETS } from '~queries/valueSets';
import type { ValueSets } from '~types/shared';
import {
	genderIdentityOtherCode,
	orientationOtherCode,
} from '~workflows/PatientInfo/constants';

const MockValueSets: ValueSets = {
	ethnicities: {
		en: [
			{ text: 'Mexican', value: '2148-5' },
			{ text: 'Venezuelan', value: '2147-3' },
			{ text: 'Cuban', value: '2146-4' },
			{ text: 'Dominican', value: '2145-2' },
			{ text: 'Not Hispanic or Latino', value: '2186-5' },
		],
		es: [
			{ text: 'Mexicano', value: '2148-5' },
			{ text: 'Venezolano', value: '2147-3' },
			{ text: 'Cubano', value: '2146-4' },
			{ text: 'Dominicano', value: '2145-2' },
			{ text: 'No Hispano o Latino', value: '2186-5' },
		],
	},
	ethnicityGroups: {
		en: [
			{ text: 'Yes', value: '2135-2' },
			{ text: 'No', value: '2186-5' },
		],
		es: [
			{ text: 'Si', value: '2135-2' },
			{ text: 'No', value: '2186-5' },
		],
	},
	genders: {
		en: [
			{ text: 'MALE', value: 'male' },
			{ text: 'FEMALE', value: 'female' },
			{ text: 'DOES NOT WISH TO DISCLOSE', value: 'no' },
			{ text: 'OTHER', value: genderIdentityOtherCode },
		],
		es: [
			{ text: 'MASCULINO', value: 'male' },
			{ text: 'FEMENINA', value: 'female' },
			{ text: 'NO DESEA REVELAR', value: 'no' },
			{ text: 'OTRO', value: genderIdentityOtherCode },
		],
	},
	languages: {
		en: [
			{ text: 'ENGLISH', value: 'en' },
			{ text: 'SPANISH', value: 'es' },
			{ text: 'GERMAN', value: 'de' },
		],
		es: [
			{ text: 'INGLES', value: 'en' },
			{ text: 'ESPANOL', value: 'es' },
			{ text: 'ALEMAN', value: 'de' },
		],
	},
	maritalStatuses: {
		en: [
			{ text: 'SINGLE', value: 'S' },
			{ text: 'MARRIED', value: 'M' },
			{ text: 'DOMESTIC PARTNER', value: 'T' },
		],
		es: [
			{ text: 'SOLO', value: 'S' },
			{ text: 'CASADO', value: 'M' },
			{ text: 'SOCIO DOMESTICO', value: 'T' },
		],
	},
	orientations: {
		en: [
			{ text: 'STRAIGHT OR HETEROSEXUAL', value: '20430005' },
			{ text: 'LESBIAN, GAY OR HOMOSEXUAL', value: '20430006' },
			{ text: 'OTHER', value: orientationOtherCode },
		],
		es: [
			{ text: 'RECTO O HETEROSEXUAL', value: '20430005' },
			{ text: 'LESBIANA, GAY U HOMOSEXUAL', value: '20430006' },
			{ text: 'OTRO', value: orientationOtherCode },
		],
	},
	pronouns: {
		en: [
			{ text: 'HE/HIM', value: 'he/him' },
			{ text: 'SHE/HER', value: 'she/her' },
		],
		es: [
			{ text: 'EL', value: 'he/him' },
			{ text: 'ELLA', value: 'she/her' },
		],
	},
	races: {
		en: [
			{ text: 'American Indian or Alaska Native', value: '1002-5' },
			{ text: 'Asian', value: '2028-9' },
			{ text: 'Black or African American', value: '2054-5' },
			{ text: 'Native Hawaiian or Other Pacific Islander', value: '2076-8' },
			{ text: 'White', value: '2106-3' },
		],
		es: [
			{ text: 'Indio Americano o Nativo de Alaska', value: '1002-5' },
			{ text: 'Asiático', value: '2028-9' },
			{ text: 'Negro o Afroamericano', value: '2054-5' },
			{ text: 'Nativo de Hawái u Otras Islas del Pacífico', value: '2076-8' },
			{ text: 'Blanco', value: '2106-3' },
		],
	},
	sexes: {
		en: [
			{ text: 'MALE', value: 'male' },
			{ text: 'FEMALE', value: 'female' },
			{ text: 'UNKNOWN', value: 'UNK' },
		],
		es: [
			{ text: 'MASCULINO', value: 'male' },
			{ text: 'FEMENINA', value: 'female' },
			{ text: 'DESCONOCIDO', value: 'UNK' },
		],
	},
};

export const EmptyValueSets: ValueSets = {
	ethnicities: {
		en: [],
		es: [],
	},
	ethnicityGroups: {
		en: [],
		es: [],
	},
	genders: {
		en: [],
		es: [],
	},
	languages: {
		en: [],
		es: [],
	},
	maritalStatuses: {
		en: [],
		es: [],
	},
	orientations: {
		en: [],
		es: [],
	},
	pronouns: {
		en: [],
		es: [],
	},
	races: {
		en: [],
		es: [],
	},
	sexes: {
		en: [],
		es: [],
	},
};

export const GET_VALUE_SETS_MOCK: MockedResponse = {
	request: { query: GET_VALUE_SETS },
	result: { data: MockValueSets },
};

export default MockValueSets;
