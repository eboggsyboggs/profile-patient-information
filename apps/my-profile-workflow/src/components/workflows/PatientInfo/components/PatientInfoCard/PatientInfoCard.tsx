import React from 'react';
import { ContactInfoCardProps } from '~types/shared';
import Address from '../Address';
import PatientInfo from '../PatientInfo';
import PhoneInfo from '../PhoneInfo';

const ContactInfoCard: React.FC<ContactInfoCardProps> = (props) => {
	const { patientInfo, setPatientInfo, errorsState, setErrorsState } = props;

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

	return (
		<section>
			<PatientInfo
				info={patientInfo.info}
				errorsState={errorsState}
				setErrorsState={setErrorsState}
				setVal={setPatientInfoVal}
			/>
			<PhoneInfo
				phoneInfo={patientInfo.phone}
				errorsState={errorsState}
				setErrorsState={setErrorsState}
				setVal={setPhoneVal}
			/>
			<Address
				address={patientInfo.address}
				errorsState={errorsState}
				setErrorsState={setErrorsState}
				setVal={setAddressVal}
			/>
		</section>
	);
};

export default ContactInfoCard;
