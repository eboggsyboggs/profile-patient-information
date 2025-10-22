import type { FormProps } from '@athena/spark/Form';
import Form from '@athena/spark/Form';
import React, { forwardRef, useRef } from 'react';

const ForwardRefForm = forwardRef<HTMLFormElement, FormProps>((props, ref) => {
	return (
		<div
			ref={(node) => {
				if (!node) return;
				// Find the actual form element and forward it to the provided ref
				const formElement = node.querySelector('form');
				if (formElement instanceof HTMLFormElement && ref) {
					// Check if ref is a function or an object
					if (typeof ref === 'function') {
						ref(formElement);
					} else {
						ref.current = formElement;
					}
				}
			}}>
			<Form {...props} />
		</div>
	);
});

const SCIForm: React.FC<FormProps> = ({ children, ...props }) => {
	const formEl = useRef<HTMLFormElement | null>(null);

	return (
		<ForwardRefForm {...props} ref={formEl}>
			<>{children}</>
		</ForwardRefForm>
	);
};

export default SCIForm;
