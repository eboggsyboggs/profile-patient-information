//  Under 13 TPU with no medications and no forms
//  Because TPU, no screeners
//  TODO:
//    TPU should also trigger the FORMS_INSTRUCTIONS_TEXT_TPU_ADDENDUM text
//    in the Form component, but encounterData is set during startCheckin,
//    which is called in WhoAreYouPage and TPUForm, so it doesn't work directly from the hub page
import { createDefaultPersona } from './util';

const BabyYoda = createDefaultPersona('Baby Yoda (under 13)')
  .overrideConfig('GetPatient', { dataset: 'babyYoda' })
  .overrideConfig('PostValidateTFAPasscode', { dataset: 'under13' })
  .overrideConfig('GetMedications', { dataset: 'empty' })
  .overrideConfig('PostExchangeJoincode', { dataset: 'tpu' })
  .overrideConfig('GetScreeners', { dataset: 'empty' })
  .overrideConfig('GetForms', { dataset: 'empty' });

export default BabyYoda;
