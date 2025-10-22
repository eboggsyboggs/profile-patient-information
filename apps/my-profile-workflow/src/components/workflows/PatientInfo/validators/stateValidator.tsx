import { STATES_OPTIONS } from '~workflows/PatientInfo/constants';

const stateValidator = (state: string): boolean => {
  return !!STATES_OPTIONS.find((thisState) => thisState.value === state);
};

export default stateValidator;
