import { gql } from '@apollo/client';

export const POST_AUTHORIZE_FROM_MESSAGE = gql`
  mutation PostValidateLoginWithAthena($input: PostValidateLoginWithAthenaInput!) {
    postValidateLoginWithAthena(input: $input) {
      isTPU
      token
    }
  }
`;

export const POST_SEND_TFA_PASSCODE = gql`
  mutation PostSendTFAPasscode($input: PostSendTFAPasscodeInput!) {
    postSendTFAPasscode(input: $input) {
      token
    }
  }
`;

export const POST_EXCHANGE_TFA_JWT = gql`
  mutation PostExchangeTfaJwt($input: PostExchangeTfaJwtInput!) {
    postExchangeTfaJwt(input: $input) {
      accessToken
    }
  }
`;

export const POST_VALIDATE_LINK = gql`
  mutation PostValidateTFALink($input: PostValidateTFALinkInput!) {
    postValidateTFALink(input: $input) {
      message
      status
      token
      verificationOptions {
        homePhone
        mobilePhone
        sms
        loginWithAthena
      }
    }
  }
`;

export const POST_VALIDATE_PORTAL = gql`
  mutation PostValidatePortal($input: PostValidatePortalInput!) {
    postValidatePortal(input: $input) {
      isTPU
      token
    }
  }
`;

export const POST_VALIDATE_TFA_PASSCODE = gql`
  mutation PostValidateTFAPasscode($input: PostValidateTFAPasscodeInput!) {
    postValidateTFAPasscode(input: $input) {
      patientAge
      token
    }
  }
`;

export const POST_VALIDATE_DEMOGRAPHICS = gql`
  mutation PostValidateDemographics($input: PostValidateDemographicsInput!) {
    postValidateDemographics(input: $input) {
      accessToken
      patientAge
    }
  }
`;
