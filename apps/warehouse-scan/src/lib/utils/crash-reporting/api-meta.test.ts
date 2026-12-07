import {
  resolvePathTemplate,
  resolveRequestMeta,
  shouldReportApiError,
} from './api-meta';

describe('crash-reporting api-meta', () => {
  test('resolvePathTemplate strips query and numeric segments', () => {
    expect(resolvePathTemplate('/orders/123/items?foo=bar')).toBe(
      '/orders/:id/items',
    );
  });

  test('resolveRequestMeta from FetchArgs', () => {
    expect(
      resolveRequestMeta({url: '/login', method: 'post'}),
    ).toEqual({method: 'POST', pathTemplate: '/login'});
  });

  test('shouldReportApiError', () => {
    expect(shouldReportApiError({status: 401})).toBe(false);
    expect(shouldReportApiError({status: 404})).toBe(true);
    expect(shouldReportApiError({status: 500})).toBe(true);
    expect(shouldReportApiError({status: 'TIMEOUT_ERROR'})).toBe(true);
  });
});
