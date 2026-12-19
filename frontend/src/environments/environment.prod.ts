export const environment = {
  production: true,
  // All services call relative /api/... URLs: in dev the Angular proxy (proxy.conf.json)
  // forwards them to :8081; in production serve the app and the API from the same origin.
  apiUrl: '/api/v1'
};
