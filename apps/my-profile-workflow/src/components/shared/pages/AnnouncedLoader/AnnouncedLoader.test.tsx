import { render, screen } from '@testing-library/react';
import AnnouncedLoader from './AnnouncedLoader';

describe('<AnnouncedLoader />', () => {
	it('names the loader with the provided loading text', () => {
		render(<AnnouncedLoader loadingText='loading page' />);
		const alertDiv = screen.getByRole('alert');
		expect(alertDiv).toHaveTextContent(/loading page/i);
	});
});
