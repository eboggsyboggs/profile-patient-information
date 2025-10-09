import { getForgeMultiselectValue, isForgeMultiselectEvent } from './util';

const regularInput = document.createElement('input');

const typeaheadInput = document.createElement('input');
typeaheadInput.setAttribute('aria-labelledby', 'quickview.fakecomponent-label');
typeaheadInput.className = 'fe_c_multiselect__input';

const makeNormalEvent = (target: any) => ({
  target,
  type: 'blur',
});

const fakeEvent = {
  description: 'Fake version of fake event',
  target: {
    id: 'quickview.fakecomponent',
    rawValue: undefined,
    value: {
      text: 'Fake option',
      value: '1',
    },
  },
};

describe('utils > getForgeMultiselectValue', () => {
  it('should get value from normal event', () => {
    // function queries the dom to find the hidden input that stores the value
    // so let's make sure the dom has stuff to query
    document.body.innerHTML = `
      <div id="quickview.fakecomponent">
        <input type="hidden" value="1">
      </div>
    `;
    const multiselectNormalEvent = makeNormalEvent(typeaheadInput);
    expect(getForgeMultiselectValue(multiselectNormalEvent)).toBe('1');
  });

  it('should get value from custom fake event', () => {
    expect(getForgeMultiselectValue(fakeEvent)).toBe('1');
  });
});

describe('utils > isForgeMultiselectEvent', () => {
  it('should return true on multiselect normal event', () => {
    const multiselectNormalEvent = makeNormalEvent(typeaheadInput);
    expect(isForgeMultiselectEvent(multiselectNormalEvent)).toBe(true);
  });

  it('should return true on multiselect custom fake event', () => {
    expect(isForgeMultiselectEvent(fakeEvent)).toBe(true);
  });

  it('should return false on non-multiselect normal event', () => {
    const multiselectNormalEvent = makeNormalEvent(regularInput);
    expect(isForgeMultiselectEvent(multiselectNormalEvent)).toBe(false);
  });
});
