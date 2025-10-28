import dayjs from 'dayjs';
import 'dayjs/locale/es';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import { filterUniqueObjects } from '~lib/misc';
import type { Address, ValueSet, ValueSetGroup } from '~types/shared';
import { hispanicOrLatino } from '~workflows/PatientInfo/constants';

dayjs.extend(localizedFormat);

/**
 * Returns a string formatted to be sentence case (does not capitalize an entire string).
 * Could probably go for a different name!
 */
export const capitalizeString = (string: string): string => {
	return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
};

export const cleanString = (string: string): string => {
	return string.trim();
};

export const convertDateToFHIR = (dateString: string): string => {
	const [month, day, year] = dateString.split('-');
	return `${year}-${month}-${day}`;
};

export const convertDateToUX = (dateString: string): string => {
	const [year, month, day] = dateString.split('-');
	return `${month}-${day}-${year}`;
};

export const convertDateToFieldFormat = (dateString: string): string => {
	return dateString.split('/').join('-');
};

export const convertPhoneToFHIR = (phone: string): string => {
	return phone
		.split('')
		.filter((char) => char >= '0' && char <= '9')
		.join('');
};

export const convertPhoneToUX = (
	phone: string | null,
	hyphenateAreaCode = false
): string => {
	if (!phone) return '';
	const cleanNumber = phone.replace(/\D/g, '').slice(-10);
	const areaCode = cleanNumber.slice(0, 3);
	const sevenDigit = `${cleanNumber.slice(3, 6)}-${cleanNumber.slice(6)}`;
	return hyphenateAreaCode
		? `${areaCode}-${sevenDigit}`
		: `(${areaCode}) ${sevenDigit}`;
};

export const formatCurrency = (amount: number): string =>
	`$${(Math.round(amount * 100) / 100).toFixed(2)}`;

// Make sure you want to use this function and notformatToMonthDayYear
export const formatDate = (date: string, format: string): string =>
	dayjs(date).format(format);

export const translateDate = (date: dayjs.Dayjs, lang: string): string => {
	const formattedDate = date.locale(lang).format('dddd, LL');
	return lang === 'es' ? formattedDate.toLowerCase() : formattedDate;
};

export const formatAddress = (address: Address): string => {
	const lineOne = `${address.line}\n`;
	const lineTwo = `${address.unit}\n`;
	const lineThree = `${capitalizeString(address.city)}, ${address.state} ${address.postalCode.slice(0, 5)}`;
	return `${lineOne}${address.unit ? lineTwo : ''}${lineThree}`;
};

export const convertISOToCalendar = (
	dateString: string,
	lang: string
): string => {
	return dayjs(dateString).locale(lang).format('L');
};

export const formatEthnicityGroups = (
	valueSets: ValueSetGroup
): ValueSetGroup => {
	return {
		en: valueSets.en.map((ethnicityGroup: ValueSet) => ({
			...ethnicityGroup,
			text: ethnicityGroup.value === hispanicOrLatino ? 'Hispanic or Latino' : 'Not Hispanic or Latino',
		})),
		es: valueSets.es.map((ethnicityGroup: ValueSet) => ({
			...ethnicityGroup,
			text: ethnicityGroup.value === hispanicOrLatino ? 'Hispano o Latino' : 'No Hispano o Latino',
		})),
	};
};

export const formatValueSets = (array: ValueSet[]): ValueSet[] => {
	// capitalize and unique
	const unique = filterUniqueObjects([...array]).map((valueSet) => {
		const newValueSet = { ...valueSet, text: capitalizeString(valueSet.text) };
		return newValueSet;
	});

	const alphabetize = (a: ValueSet, b: ValueSet): number =>
		a.text.localeCompare(b.text);

	// push sets into arrays based on order
	const orders: { [order: string]: ValueSet[] } = {};
	unique.forEach((valueSet) => {
		if (orders[valueSet.order]) orders[valueSet.order].push(valueSet);
		else orders[valueSet.order] = [valueSet];
	});

	// ascending order, undefined will always be last
	const sortedKeys = Object.keys(orders).sort(
		(a: string, b: string): number => Number(a) - Number(b)
	);

	const sortedValueSets: ValueSet[][] = [];
	sortedKeys.forEach((key) => {
		sortedValueSets.push(orders[key].sort(alphabetize));
	});
	return sortedValueSets.flat();
};

// Remove context prefix from patient/appointment/etc IDs
export const getIDFromString = (IDString: string): string =>
	IDString.split('-')[1];

export const capitalizeFirstLetter = (word: string) =>
	word.charAt(0).toUpperCase() + word.slice(1);

export const formatEmail = (email: string) => {
	return cleanString(email).toLowerCase();
};

/**
 *
 * @param dateString
 * @returns formatted date string
 *
 * Utility function to format a datestring to MM/DD/YYYY. Use this function if your datestring
 * is separated by '-' since those strings can cause issues on Safari based browsers (Desktop & Mobile)
 */
export const formatToMonthDayYear = (dateString: string) =>
	dayjs(new Date(dateString.replace(/-/g, '/'))).format('MM/DD/YYYY');

export const invalidUXDateFormat = (date: string) => {
	return !/^(0[1-9]|1[0-2])-(0[1-9]|1\d|2\d|3[01])-(19|20)\d{2}$/.test(date);
};

export const pastOrCurrentDate = (date: string) => {
	// Parse the date parts to integers and adjust for UTC conversion
	const parts = date.split('-');
	const day = parseInt(parts[1]);
	const month = parseInt(parts[0]) - 1;
	const year = parseInt(parts[2]);

	const today = new Date(Date.now());
	const dateInput = new Date(year, month, day);
	return dateInput.setHours(0, 0, 0, 0) <= today.setHours(0, 0, 0, 0);
};

export const startDateIsAfterStopDate = (
	startDate: string,
	stopDate: string
) => {
	// Parse the date parts to integers and adjust for UTC conversion
	const startDateParts = startDate.split('/');
	const startDay = parseInt(startDateParts[1]);
	const startMonth = parseInt(startDateParts[0]) - 1;
	const startYear = parseInt(startDateParts[2]);

	const stopDateParts = stopDate.split('-');
	const stopDay = parseInt(stopDateParts[1]);
	const stopMonth = parseInt(stopDateParts[0]) - 1;
	const stopYear = parseInt(stopDateParts[2]);

	const startDateAsDate = new Date(startYear, startMonth, startDay);
	const stopDateAsDate = new Date(stopYear, stopMonth, stopDay);
	return (
		startDateAsDate.setHours(0, 0, 0, 0) > stopDateAsDate.setHours(0, 0, 0, 0)
	);
};
