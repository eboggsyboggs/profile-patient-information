import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { setupI18nForTesting } from '~i18n';
import PageNotFound from './PageNotFound';

const i18n = setupI18nForTesting();
const t = i18n.t.bind(i18n);

describe('<PageNotFound />', () => {
	it('should render', () => {
		render(<PageNotFound />, { wrapper: MemoryRouter });

		const btn = screen.getByRole('link', { name: t('BACK_TO_CHECK_IN') });

		expect(btn).toBeVisible();
		userEvent.click(btn);
	});
});
