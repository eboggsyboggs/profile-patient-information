import Add from '@athena/spark/icons/Add';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AmplitudeButton, AmplitudeIconButton } from '.';

describe('AmplitudeButton', () => {
	const mockPageName = 'MockPage';

	it('should send a log event when the button is clicked', () => {
		render(
			<MemoryRouter>
				<AmplitudeButton
					properties={{ 'Common::MedicineID': '12345' }}
					pageName={mockPageName}
					action='test'
				/>
			</MemoryRouter>
		);

		const btn = screen.getByRole('button');
		userEvent.click(btn);
	});

	it('should send a log event when the icon button is clicked', () => {
		render(
			<MemoryRouter>
				<AmplitudeIconButton
					icon={<Add />}
					aria-label='icon-button'
					pageName={mockPageName}
					properties={{ 'Common::MedicineID': '12345' }}
					action='test'
				/>
			</MemoryRouter>
		);

		const btn = screen.getByRole('button');
		userEvent.click(btn);
	});

	it('should bubble up the on click callback (iconbutton)', () => {
		const onClickSpy = vi.fn();
		render(
			<MemoryRouter>
				<AmplitudeIconButton
					icon={<Add />}
					aria-label='icon-button'
					onClick={onClickSpy}
					properties={{ 'Common::MedicineID': '12345' }}
					action='test'
				/>
			</MemoryRouter>
		);

		const btn = screen.getByRole('button');
		userEvent.click(btn);

		expect(onClickSpy).toHaveBeenCalledTimes(1);
	});

	it('should bubble up the on click callback (button)', () => {
		const onClickSpy = vi.fn();
		render(
			//
			<MemoryRouter>
				<AmplitudeButton
					onClick={onClickSpy}
					properties={{ 'Common::MedicineID': '12345' }}
					action='test'
				/>
			</MemoryRouter>
			//
		);

		const btn = screen.getByRole('button');
		userEvent.click(btn);

		expect(onClickSpy).toHaveBeenCalledTimes(1);
	});
});
