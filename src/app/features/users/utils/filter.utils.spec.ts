import {
  areFiltersEqual,
  buildActiveFilters,
  normalizeFilterValue,
  normalizeQueryParam
} from './filter.utils';

describe('filter.utils', () => {
  it('normalizes strings and numeric values into trimmed strings', () => {
    expect(normalizeFilterValue('  Boston  ')).toBe('Boston');
    expect(normalizeFilterValue(32)).toBe('32');
    expect(normalizeFilterValue(null)).toBe('');
  });

  it('compares filters by value rather than object identity', () => {
    expect(areFiltersEqual({ age: '30', city: 'Boston' }, { age: '30', city: 'Boston' })).toBeTruthy();
    expect(areFiltersEqual({ age: '30' }, { age: '31' })).toBeFalsy();
  });

  it('builds active filters from mixed values', () => {
    expect(
      buildActiveFilters({
        query: '  Jane  ',
        age: 32,
        gender: '',
        city: '  '
      })
    ).toEqual({ query: 'Jane', age: '32' });
  });

  it('normalizes query params and handles null', () => {
    expect(normalizeQueryParam('  test  ')).toBe('test');
    expect(normalizeQueryParam(null)).toBe('');
  });
});