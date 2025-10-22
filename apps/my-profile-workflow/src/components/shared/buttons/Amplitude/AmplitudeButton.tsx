import Button, { ButtonProps } from '@athena/spark/Button';
import IconButton, { IconButtonProps } from '@athena/spark/IconButton';
import React, { forwardRef } from 'react';
// import { EventProperties } from '~lib/analytics';
import LinkButton, { LinkButtonProps } from '../LinkButton/LinkButton';

export type AmplitudeProps = {
	action: string;
	properties?: any;
	pageName?: string;
};

export type AmplitudeButtonProps = AmplitudeProps & ButtonProps;
export type AmplitudeLinkButtonProps = AmplitudeProps & LinkButtonProps;
export type AmplitudeIconButtonProps = AmplitudeProps & IconButtonProps;

export const AmplitudeButton = forwardRef<
	HTMLButtonElement,
	AmplitudeButtonProps
>((props, ref) => {
	const { action, properties, pageName, ...buttonProps } = props;

	const handleOnClick = (
		e: React.MouseEvent<HTMLButtonElement, MouseEvent>
	) => {
		if (props.onClick) {
			props.onClick(e);
		}
	};

	return (
		<Button
			ref={ref}
			{...buttonProps}
			disabled={buttonProps.disabled || buttonProps.showLoadingSpinner}
			showLoadingSpinner={buttonProps.showLoadingSpinner || false}
			onClick={handleOnClick}
		/>
	);
});

AmplitudeButton.displayName = 'AmplitudeButton';

export const AmplitudeLinkButton: React.FC<AmplitudeLinkButtonProps> = (
	props
) => {
	const { action, properties, pageName, ...linkButtonProps } = props;

	const handleOnClick = () => {};

	return <LinkButton {...linkButtonProps} onClick={handleOnClick} />;
};

AmplitudeButton.displayName = 'AmplitudeLinkButton';

export const AmplitudeIconButton = forwardRef<
	HTMLButtonElement,
	AmplitudeIconButtonProps
>((props, ref) => {
	const { action, properties, pageName, ...iconButtonProps } = props;

	const handleOnClick = (
		e: React.MouseEvent<HTMLButtonElement, MouseEvent>
	) => {
		if (props.onClick) {
			props.onClick(e);
		}
	};

	return <IconButton ref={ref} {...iconButtonProps} onClick={handleOnClick} />;
});

AmplitudeIconButton.displayName = 'AmplitudeIconButton';
