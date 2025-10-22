export const isForgeMultiselectEvent = (e: any) => {
  // Hack to figure out if the component uses Forge MultiSelect (for example, TypeaheadSelect does)
  // The onChange event uses a fake event with a weird target.value object while onBlur uses normal event
  return typeof e.target.value === 'object' || e.target.classList?.contains('fe_c_multiselect__input');
};

export const getForgeMultiselectValue = (e: any) => {
  if (typeof e.target.value === 'object') {
    // onChange
    // see note in isForgeMultiselectEvent
    const valueObj = e.target.value as any;
    return valueObj.value;
  } else {
    // onBlur, need to find value since input element doesn't have value attribute set
    const targetId = e.target.getAttribute('aria-labelledby').replace('-label', '');
    // This just gets the first value, so don't use this on a true multiselect where you need all the values
    return document.getElementById(targetId)?.querySelector('input[type=hidden]')?.getAttribute('value') || '';
  }
};
