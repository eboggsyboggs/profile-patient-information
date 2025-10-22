import { gql } from '@apollo/client';

// https://prd-api-develop.px.nonprod.athena.io/swagger-ui/index.html?configUrl=/api-docs/swagger-config#/Feature%20Toggles/
const GET_ROLLOUT_TOGGLES = gql`
  query GetRolloutToggles {
    getRolloutToggles {
      name
      enabled
    }
  }
`;

export default GET_ROLLOUT_TOGGLES;
