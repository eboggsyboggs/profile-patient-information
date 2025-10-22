import { render, screen } from '@testing-library/react';
import ValidatedFormField from './ValidatedFormField';

import userEvent from '@testing-library/user-event';
import { setupI18nForTesting } from '~i18n';
import { patternValidator } from '~shared/inputs/util/validators';

setupI18nForTesting();

describe('ValidatedFormField', () => {
	it('should show an error message if the validator does not pass on blur', () => {
		render(
			<ValidatedFormField
				ariaLabel='Test Field'
				label='Test Field'
				validator={(value) => patternValidator(value.toString(), 'test')}
				id='1'
			/>
		);
		userEvent.type(screen.getByRole('textbox'), 'invalid text');
		userEvent.tab();
		screen.getByRole('alert');
	});

	it('the error should go away if the validation starts passing', () => {
		render(
			<ValidatedFormField
				ariaLabel='Test Field'
				label='Test Field'
				validator={(value) => patternValidator(value.toString(), 'test')}
				id='1'
			/>
		);
		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
		userEvent.type(screen.getByRole('textbox'), 'te');
		userEvent.tab();
		screen.getByRole('alert');
		userEvent.type(screen.getByRole('textbox'), 'st');
		userEvent.tab();
		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
	});
});
