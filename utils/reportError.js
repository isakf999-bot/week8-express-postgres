import * as Sentry from "@sentry/node";

// Tags the error with the feature it came from and sends it to Sentry.
export const reportError = (error, feature) => {
  Sentry.setTag("feature", feature);
  Sentry.captureException(error);
};
