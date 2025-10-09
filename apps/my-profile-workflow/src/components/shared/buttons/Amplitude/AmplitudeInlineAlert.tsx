import InlineAlert, { InlineAlertProps } from '@athena/spark/InlineAlert';
import { AmplitudeProps } from './AmplitudeButton';

type AmplitudeInlineAlertProps = AmplitudeProps &
	Omit<InlineAlertProps, 'as'> & { as?: 'div' | 'p' };

export const AmplitudeInlineAlert = (props: AmplitudeInlineAlertProps) => {
	const { action, properties, pageName, ...alertProps } = props;
	return <InlineAlert {...alertProps} />;
};
