import RadioGroup from '@athena/spark/RadioGroup';
import Select from '@athena/spark/Select';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import RequiredFormField from '~shared/inputs/RequiredFormField';
import SCIForm from './SCIForm';

function TestComponentState() {
	const [relationship, setRelationship] = useState('');
	const [firstName, setFirstName] = useState('');
	const [isMobile, setIsMobile] = useState('');

	return (
		<SCIForm>
			<RequiredFormField
				id='relationship'
				ariaLabel='Relationship'
				label='Relationship'
				value={relationship}
				onChange={(e) => setRelationship(e.target.value)}
				inputAs={Select}
				options={[
					{ text: 'Father', value: 'father' },
					{ text: 'Mother', value: 'mother' },
				]}
				required
			/>
			<RequiredFormField
				autoComplete='given-name'
				id='firstName'
				ariaLabel='First Name'
				label='First Name'
				value={firstName}
				onChange={(e) => setFirstName(e.target.value)}
				required
			/>
			<RequiredFormField
				id='isMobile'
				inputAs={RadioGroup}
				ariaLabel='Is Mobile?'
				label='Is Mobile'
				options={[
					{ text: 'Yes', value: 'yes' },
					{ text: 'No', value: 'no' },
				]}
				layout='large'
				value={isMobile}
				onChange={(e) => setIsMobile(e.target.value)}
				required
			/>
		</SCIForm>
	);
}

describe('SCIForm', () => {
	const setup = () =>
		render(
			<SCIForm>
				<input id='email' name='email' defaultValue='test@example.com' />
				<input name='password' defaultValue='123456' />
				<input defaultValue='unnamed' />
			</SCIForm>
		);

	const getAllInputs = (): HTMLInputElement[] => {
		return [
			...screen.queryAllByRole('textbox'),
			...screen.queryAllByRole('checkbox'),
			...screen.queryAllByRole('radio'),
			...screen.queryAllByRole('spinbutton'),
			...screen.queryAllByRole('combobox'),
			...screen.queryAllByRole('switch'),
		].filter((el): el is HTMLInputElement => el instanceof HTMLInputElement);
	};
	it('randomizes names on mount', async () => {
		setup();

		await waitFor(() => {
			const inputs = getAllInputs();
			expect(inputs.length).toBe(3);

			inputs.forEach((input) => {
				expect(input.name).toMatch(/^SCI_/);
				expect(input.name).toMatch(/_[a-z0-9]{8}$/); // Random suffix
			});
		});
	});

	it('Randomize inputs again on visibility change', async () => {
		setup();

		// Patch visibilityState to simulate tab visibility change
		Object.defineProperty(document, 'visibilityState', {
			configurable: true,
			get: () => 'visible',
		});

		fireEvent(document, new Event('visibilitychange'));

		await waitFor(() => {
			const recheckedInputs = getAllInputs();
			recheckedInputs.forEach((input) => {
				expect(input.name).toMatch(/^SCI_/);
				expect(input.name).toMatch(/_[a-z0-9]{8}$/);
			});
		});
	});

	it('should allow react to update states', () => {
		render(<TestComponentState />);

		const relationshipSelect = screen.getByRole('combobox', {
			name: 'Relationship',
		});
		userEvent.selectOptions(
			relationshipSelect,
			screen.getByRole('option', { name: 'Father' })
		);

		const firstNameInput = screen.getByRole('textbox', { name: 'First Name' });
		userEvent.type(firstNameInput, 'test');

		const mobileYesRadio = screen.getByRole('radio', { name: 'Yes' });
		const mobileNoRadio = screen.getByRole('radio', { name: 'No' });
		userEvent.click(mobileYesRadio);

		expect(relationshipSelect).toHaveValue('father');
		expect(firstNameInput).toHaveValue('test');
		expect(mobileYesRadio).toBeChecked();
		expect(mobileNoRadio).not.toBeChecked();
	});
});
