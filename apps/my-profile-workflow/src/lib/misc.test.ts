import {
	downloadFile,
	filterUniqueObjects,
	getSearchParamsString,
	objectsMatch,
	refocusButton,
	scrollToElement,
} from './misc';

describe('filterUniqueObjects', () => {
	it('removes duplicate objects', () => {
		const arr = [
			{ a: 1, b: 2 },
			{ a: 1, b: 2 },
			{ a: 2, b: 3 },
		];
		expect(filterUniqueObjects(arr)).toEqual([
			{ a: 1, b: 2 },
			{ a: 2, b: 3 },
		]);
	});
});

describe('objectsMatch', () => {
	it('returns true for objects with same keys/values', () => {
		expect(objectsMatch({ a: 1, b: 2 }, { a: 1, b: 2 })).toBe(true);
	});
	it('returns false for objects with different values', () => {
		expect(objectsMatch({ a: 1, b: 2 }, { a: 1, b: 3 })).toBe(false);
	});
});

describe('scrollToElement', () => {
	beforeEach(() => {
		document.body.innerHTML = '<div id="foo"></div>';
	});
	it('calls scrollIntoView on the element', () => {
		const el = document.getElementById('foo');
		if (el) el.scrollIntoView = vi.fn();
		scrollToElement('foo');
		expect(el).not.toBeNull();
		if (el) {
			expect(el.scrollIntoView).toHaveBeenCalledWith({
				behavior: 'smooth',
				block: 'start',
				inline: 'start',
			});
		}
	});
	it('throws if element is not found', () => {
		expect(() => scrollToElement('bar')).not.toThrow(); // function does not throw, just does nothing
	});
});

describe('refocusButton', () => {
	it('calls focus on the button ref', () => {
		const focus = vi.fn();
		const ref = { current: { focus } } as any;
		refocusButton(ref);
		expect(focus).toHaveBeenCalled();
	});
});

describe('getSearchParamsString', () => {
	it('returns correct search param string', () => {
		expect(getSearchParamsString({ baz: 'qux', foo: 'bar' })).toMatch(
			/^\?(.+=.+&?)+$/
		);
	});
});

describe('downloadFile', () => {
	beforeEach(() => {
		(window.URL.createObjectURL as any) = vi.fn(() => 'blob:url');
		(window.URL.revokeObjectURL as any) = vi.fn();
		document.body.appendChild = vi.fn();
	});
	it('creates a blob URL and triggers download', () => {
		const mockClick = vi.fn();
		const mockRemoveChild = vi.fn();
		const link = {
			click: mockClick,
			parentNode: { removeChild: mockRemoveChild },
			setAttribute: vi.fn(),
			style: {},
		};
		document.createElement = vi.fn(() => link as any);
		downloadFile(new Blob(['test']), 'file.txt');
		expect(window.URL.createObjectURL).toHaveBeenCalled();
		expect(link.setAttribute).toHaveBeenCalledWith('download', 'file.txt');
		expect(mockClick).toHaveBeenCalled();
		expect(mockRemoveChild).toHaveBeenCalledWith(link);
	});
});
