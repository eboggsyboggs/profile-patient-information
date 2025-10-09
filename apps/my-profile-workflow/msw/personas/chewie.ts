import { createDefaultPersona } from './util';

// Created to test patient email and phone not being required for TPU
const Chewie = createDefaultPersona('Chewie').overrideConfig('GetPatient', { dataset: 'chewie' });

export default Chewie;
