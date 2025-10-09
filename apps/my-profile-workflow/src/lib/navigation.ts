import { GraphQLError } from 'graphql';
import { isDev, isProd } from './dev';

export const preventTabClose = (e: BeforeUnloadEvent): string => {
  e.preventDefault();
  const confirmationMessage = '';
  (e || window.event).returnValue = confirmationMessage; // Gecko + IE
  return confirmationMessage;
};

export let redirectUrl = 'https://pxppapp.px.athena.io/login';
export const setRedirectUrl = (practiceId: string, brandId?: string | null): void => {
  if (practiceId) {
    redirectUrl = `https://${practiceId}${brandId ? `-${brandId}` : ''}.portal.athenahealth.com`;
  }
};

export const redirectToPortal = (enableDevRedirect?: boolean) => {
  if (isDev) {
    console.error(`Hello Dev, you would be redirected to portal right now if you were in prod`);
  }
  if (isProd || enableDevRedirect) {
    // disable browser 'Leave page' pop-up on PatientInfoPage
    window.removeEventListener('beforeunload', preventTabClose);
    window.removeEventListener('onunload', preventTabClose);
    window.location.replace(redirectUrl);
  }
};

// This array will only be strings, but GraphQLError.paths is strings and/or numbers
const redirectExemptOperations: (string | number)[] = ['postValidateDemographics'];

/**
 * This function may need to be augmented in the future to be aware of the current router location
 * or take a location as an argument. If an operation will be exempt on certain pages but not
 * on others, update this function and perhaps redirectExemptOperations could be an object like
 * {
 *  [operationName]: [exemptRoute1, exemptRoute2],
 * }
 **/
export const isOperationExemptFromRedirect = (error: GraphQLError) => {
  if (!error.path) return false;
  const operationName = error.path[0] || '';
  return redirectExemptOperations.includes(operationName);
};
