import Attention from '@athena/spark/icons/Attention';
import React from 'react';

interface ErrorProps {
  id?: string;
  error: string;
}

const ErrorMessage: React.FC<ErrorProps> = (props) => {
  const { error, id } = props;
  return (
    <div className="fe_c_form-error fe_c_form-error--attention fe_c_form-field__form-error">
      <Attention height={16} className="fi_c_icon--default fi_c_icon--small fe_c_form-error__icon" />
      <div id={id} className="fe_c_form-error__content">
        <span role="alert">{error}</span>
      </div>
    </div>
  );
};

export default ErrorMessage;
