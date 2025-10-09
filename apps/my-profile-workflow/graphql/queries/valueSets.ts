import { gql } from '@apollo/client';

export const GET_VALUE_SETS = gql`
  query GetValueSets {
    ethnicities {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
    ethnicityGroups {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
    genders {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
    languages {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
    maritalStatuses {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
    orientations {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
    pronouns {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
    races {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
    sexes {
      en {
        value
        text
      }
      es {
        value
        text
      }
    }
  }
`;
