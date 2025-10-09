import { Persona } from '../../msw/personas/persona';

export const isDev = process.env.IS_DEV === 'True';
export const isProd = !isDev;

// do NOT use this function outside of dev purposes
// eslint-disable-next-line @typescript-eslint/no-empty-function
export let triggerRerender = (): void => {};

export const setTriggerRerender = (
	setState: React.Dispatch<React.SetStateAction<number>>
): void => {
	triggerRerender = () => setState((prev) => prev + 1);
};

// eslint-disable-next-line import/no-mutable-exports
export let progressCompleteTest = false;

export const setProgressCompleteTest = (complete: boolean): void => {
	progressCompleteTest = complete;
};

interface DevSettingsVals {
	useMocks: boolean;
}

export interface DevConfig extends DevSettingsVals {
	devOnlyFinancialsWidgetUrlOverride: string;
	devOnlyPersona?: Persona;
	networkDelay?: number;
}

interface DevSettingsState extends DevSettingsVals {
	set: (key: string, value: boolean) => void;
	toggle: (key: string) => void;
}

const DevSettings: DevSettingsState = {
	set: (key: string, value: boolean): void => {
		DevSettings[key as keyof DevSettingsVals] = value;
		triggerRerender();
	},
	toggle: (key: string): void => {
		const thisKey = key as keyof DevSettingsVals;
		const newVal = !DevSettings[thisKey];
		DevSettings[thisKey] = newVal;
		triggerRerender();
	},
	useMocks: process.env.USE_MOCKS === 'True',
};

export default DevSettings;
