import Tooltip from '@athena/spark/Tooltip';
import Info from '@athena/spark/icons/Info';
import styles from './FormFieldLabelWithInfo.module.scss';

interface FormFieldLabelWithInfoProps {
	amplitudeEventAction?: string;
	id: string;
	text: string;
	tooltipText: string;
}

const FormFieldLabelWithInfo = ({
	amplitudeEventAction,
	id,
	text,
	tooltipText,
}: FormFieldLabelWithInfoProps): JSX.Element => {
	return (
		<>
			{text}
			<Tooltip text={tooltipText} id={id}>
				{/* disabling the following a11y check so the information hidden in the tooltip is discoverable by tabbing */}
				{/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
				<div
					role='button'
					aria-label={tooltipText}
					tabIndex={0}
					// Prevent the label's default click behavior so it doesn't swallow the Tooltip click event
					onMouseDown={(e) => e.preventDefault()}
					onTouchStart={(e) => e.preventDefault()}>
					<Info className={styles.infoContainer} />
				</div>
			</Tooltip>
		</>
	);
};

export default FormFieldLabelWithInfo;
