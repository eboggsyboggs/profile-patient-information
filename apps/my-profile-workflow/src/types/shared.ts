export interface ErrorsState {
	[key: string]: string;
}

export const MobilePhone = 'mobilePhone' as const;
export const HomePhone = 'homePhone' as const;

export const PhoneConsent = {
	No: 'no',
	None: 'none',
	Yes: 'yes',
} as const;

export interface RolloutToggle {
	name: string;
	enabled: boolean;
}

export interface Address {
	line: string;
	unit: string;
	city: string;
	state: string;
	postalCode: string;
	country: string;
}

export interface Demographics {
	declineEthnicity: boolean;
	declineLanguage: boolean;
	declineRace: boolean;
	ethnicities: string[];
	ethnicityGroup: string;
	language: string;
	maritalStatus: string;
	races: string[];
}

export interface Sogi {
	sex: string;
	gender: string;
	genderOther: string;
	orientation: string;
	orientationOther: string;
	pronouns: string;
}

export interface Phone {
	phoneType: string;
	homePhone: string;
	mobilePhone: string;
	consentToCall: string;
	consentToText: string;
}

export interface PatientInfo {
	firstName: string;
	lastName: string;
	disableEmail: boolean;
	disableFirstName: boolean;
	disableLastName: boolean;
	firstNameUsed: string;
	birthDate: string;
	email: string;
	middleName: string;
	noEmail: boolean;
	ssn: string;
	suffix: string;
}

export interface Patient {
	id: string;
	info: PatientInfo;
	address: Address;
	phone: Phone;
	demographics: Demographics;
	sogi: Sogi;
}

export interface ValueSet {
	value: string;
	text: string;
	order?: string;
}

export interface ValueSetGroup {
	en: ValueSet[];
	es: ValueSet[];
}

export interface ValueSets {
	languages: ValueSetGroup;
	races: ValueSetGroup;
	ethnicities: ValueSetGroup;
	ethnicityGroups: ValueSetGroup;
	maritalStatuses: ValueSetGroup;
	sexes: ValueSetGroup;
	genders: ValueSetGroup;
	orientations: ValueSetGroup;
	pronouns: ValueSetGroup;
}

export interface AddressInput {
	line: string;
	unit: string;
	city: string;
	state: string;
	postalCode: string;
	country: string;
}

export interface DemographicsInput {
	declineEthnicity: boolean;
	declineLanguage: boolean;
	declineRace: boolean;
	ethnicities: string[];
	ethnicityGroup: string;
	language: string;
	maritalStatus: string;
	races: string[];
}

export interface SogiInput {
	sex: string;
	gender: string;
	genderOther: string;
	orientation: string;
	orientationOther: string;
	pronouns: string;
}

export interface PhoneInput {
	phoneType: string;
	homePhone: string;
	mobilePhone: string;
	consentToCall: boolean;
	consentToText: boolean;
}

export interface PatientInfoInput {
	firstName: string;
	lastName: string;
	firstNameUsed: string;
	birthDate: string;
	email: string;
}

export interface PutPatientInput {
	id: string;
	info: PatientInfoInput;
	phone: PhoneInput;
	address: AddressInput;
	demographics: DemographicsInput;
	sogi: SogiInput;
}

export interface TokenResponse {
	token: string;
}

export interface ContactInfoCardProps {
	patientInfo: Patient;
	setPatientInfo: React.Dispatch<React.SetStateAction<Patient>>;
	errorsState: ErrorsState;
	setErrorsState: React.Dispatch<React.SetStateAction<ErrorsState>>;
}

export interface DemographicsCardProps {
	patientInfo: Patient;
	setPatientInfo: React.Dispatch<React.SetStateAction<Patient>>;
}

export interface PatientInfoProps {
	info: PatientInfo;
	errorsState: ErrorsState;
	setErrorsState: React.Dispatch<React.SetStateAction<ErrorsState>>;
	setVal: (prop: string, value: any) => void;
}

export interface PhoneInfoProps {
	phoneInfo: Phone;
	errorsState: ErrorsState;
	setErrorsState: React.Dispatch<React.SetStateAction<ErrorsState>>;
	setVal: (prop: string, value: any) => void;
}

export interface AddressProps {
	address: Address;
	errorsState: ErrorsState;
	setErrorsState: React.Dispatch<React.SetStateAction<ErrorsState>>;
	setVal: (prop: string, value: any) => void;
}

export interface DemographicsProps {
	demographics: Demographics;
	setVal: (prop: string, value: any) => void;
	demographicsFields: ValueSets;
}

export interface SogiProps {
	sogi: Sogi;
	setVal: (prop: string, value: any) => void;
	demographicsFields: ValueSets;
}
