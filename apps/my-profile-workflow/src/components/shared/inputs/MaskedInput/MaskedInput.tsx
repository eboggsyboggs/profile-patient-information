import FormField from '@athena/spark/FormField';
import Input from '@athena/spark/Input';
import React from 'react';
import MaskedInput, { type MaskedInputProps } from 'react-text-mask';
import { REQUIRED_MARKER } from '~workflows/PatientInfo/constants';

export interface MaskedInputWrapperProps extends MaskedInputProps {
	error?: string;
	label?: React.ReactNode;
	layout?: 'medium' | 'large';
}

const MaskedInputWrapper: React.FC<MaskedInputWrapperProps> = ({
	mask,
	defaultValue,
	onChange,
	onBlur,
	...props
}) => {
	return (
		<MaskedInput
			mask={mask}
			guide={false}
			defaultValue={defaultValue}
			onChange={onChange}
			onBlur={onBlur}
			render={(ref, innerProps) => (
				<FormField
					{...innerProps}
					{...props}
					inputAs={Input}
					inputRef={ref}
					id={props.id as string}
					requiredLabelText={REQUIRED_MARKER}
					layout='large'
				/>
			)}
		/>
	);
};

export default MaskedInputWrapper;
