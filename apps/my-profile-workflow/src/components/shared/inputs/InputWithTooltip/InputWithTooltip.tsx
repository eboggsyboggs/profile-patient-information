import React from 'react';
import Input, { InputProps } from '@athena/spark/Input';
import Tooltip, { TooltipProps } from '@athena/spark/Tooltip';

function InputWithTooltip(tooltipProps: Omit<TooltipProps, 'children'>) {
  return (props: InputProps & React.RefAttributes<HTMLInputElement>) => {
    return (
      <Tooltip {...tooltipProps}>
        <Input {...props} />
      </Tooltip>
    );
  };
}

export default InputWithTooltip;
