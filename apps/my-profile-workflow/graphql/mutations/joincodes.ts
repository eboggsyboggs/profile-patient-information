import { gql } from '@apollo/client';

// Used for postExchangeJoincode
// https://prd-api-develop.px.nonprod.athena.io/swagger-ui/index.html?configUrl=/api-docs/swagger-config#/Auth/fromJoincode
export const POST_EXCHANGE_JOINCODE = gql`
  mutation PostExchangeJoincode($input: PostExchangeJoincodeInput!) {
    postExchangeJoincode(input: $input) {
      accessToken
      message
      nextAuthStep
      status
      verificationOptions {
        homePhone
        mobilePhone
        sms
        loginWithAthena
      }
      workflowOwner
    }
  }
`;

// Used for postInitializeJoincode
// https://prd-api-develop.px.nonprod.athena.io/swagger-ui/index.html?configUrl=/api-docs/swagger-config#/Financials/initializeJoincode
export const POST_INITIALIZE_JOINCODE = gql`
  mutation PostInitializeJoincode {
    postInitializeJoincode {
      joincode
      message
      status
    }
  }
`;

// Used for PostCreateInsuranceJoincode
// Swagger link TBD
export const POST_CREATE_INSURANCE_JOINCODE = gql`
  mutation PostCreateInsuranceJoincode {
    postCreateInsuranceJoincode {
      joincode
      message
      status
    }
  }
`;

// Used for validateInsuranceJoincode ICICv2, standalone insurance widget
// https://prd-api-develop.px.nonprod.athena.io/swagger-ui/index.html?configUrl=/api-docs/swagger-config#/Auth/fromJoinCode
export const VALIDATE_INSURANCE_JOINCODE = gql`
  mutation ValidateInsuranceJoincode($input: ValidateInsuranceJoincodeInput!) {
    validateInsuranceJoincode(input: $input) {
      accessToken
      contextId
      patientId
    }
  }
`;

// Used for postPCIRedirectJoincode
// https://prd-api-develop.px.nonprod.athena.io/swagger-ui/index.html?configUrl=/api-docs/swagger-config#/Auth/preRedirectJoincode

export const POST_PCI_REDIRECT_JOINCODE = gql`
  mutation PostPCIRedirectJoincode {
    postPCIRedirectJoincode {
      joincode
      message
      status
    }
  }
`;
