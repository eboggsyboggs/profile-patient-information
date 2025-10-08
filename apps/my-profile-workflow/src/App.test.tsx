import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import App from './App';

describe('App', () => {
	it('renders Hello heading', () => {
		const { getByText } = render(<App />);
		expect(getByText('Hello')).toBeInTheDocument();
	});
});
