import FormField from '@athena/spark/FormField';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InputWithTooltip from './InputWithTooltip';

describe('InputWithTooltip', () => {
	it('should return an input with tooltip component', () => {
		// turn off console.error for this test
		vi.spyOn(console, 'error').mockImplementation(vi.fn());
		render(
			<FormField
				id='test'
				inputAs={InputWithTooltip({
					id: 'tooltip',
					text: 'tooltip text',
				})}
			/>
		);
		userEvent.hover(screen.getByRole('textbox'));
		vi.spyOn(console, 'error').mockRestore();
		expect(screen.getByRole('tooltip')).toBeInTheDocument();
	});
});
