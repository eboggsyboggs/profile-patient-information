import { gql } from '@apollo/client';

const GET_PATIENT = gql`
  query GetPatient {
    getPatient {
      id
      info {
        birthDate
        disableEmail
        disableFirstName
        disableLastName
        email
        firstName
        firstNameUsed
        lastName
        middleName
        ssn
        suffix
      }
      address {
        country
        city
        line
        postalCode
        state
        unit
      }
      phone {
        phoneType
        homePhone
        mobilePhone
        consentToCall
        consentToText
      }
      demographics {
        declineEthnicity
        declineLanguage
        declineRace
        ethnicities
        ethnicityGroup
        races
        language
        maritalStatus
      }
      sogi {
        pronouns
        orientation
        orientationOther
        sex
        gender
        genderOther
      }
    }
  }
`;

export default GET_PATIENT;
