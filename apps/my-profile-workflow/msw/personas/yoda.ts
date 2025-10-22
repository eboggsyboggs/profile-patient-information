import { createDefaultPersona } from './util';

const Yoda = createDefaultPersona('Yoda')
  .overrideConfig('GetMedications', { dataset: 'empty' })
  .overrideConfig('GetAppointment', { dataset: 'annual' })
  .overrideConfig('GetPatient', { dataset: 'yoda' })
  .overrideConfig('GetPractice', { dataset: 'bestPractice' })
  .overrideConfig('PostExchangeJoincode', { dataset: 'nonTPU' });

export default Yoda;
