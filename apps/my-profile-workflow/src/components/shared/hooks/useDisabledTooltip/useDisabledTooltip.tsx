import { useTranslation } from 'react-i18next';
import InputWithTooltip from '~shared/inputs/InputWithTooltip';

const useDisabledTooltip = () => {
  const { t } = useTranslation();
  return (disabled: boolean, text: string) =>
    disabled
      ? InputWithTooltip({
          id: text + 'Tooltip',
          placement: 'top',
          showTip: undefined,
          text: t('DISABLED_TOOLTIP', { fieldName: text.toLowerCase() }),
        })
      : undefined;
};
export default useDisabledTooltip;
