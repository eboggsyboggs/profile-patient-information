import { createDefaultPersona } from './util';

// Created to test patient email and phone not being required for TPU
const NoEmail = createDefaultPersona('NoEmail').overrideConfig('GetPatient', { dataset: 'noEmail' });

export default NoEmail;
