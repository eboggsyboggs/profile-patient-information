import { gql } from '@apollo/client';

const PUT_PATIENT = gql`
  mutation PutPatient($input: PutPatientInput!) {
    putPatient(input: $input) {
      token
    }
  }
`;

export default PUT_PATIENT;
