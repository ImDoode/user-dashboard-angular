import { UsersFilters } from '../components/users-filters/users-filters.model';
import { USERS_FILTER_FIELDS } from '../constants/users.constants';

/**
 * Нормализует значение фильтра (trim и пустые строки)
 */
export function normalizeFilterValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

export function buildActiveFilters(
  values: Partial<Record<keyof UsersFilters, unknown>>
): UsersFilters | null {
  const activeFilters: Partial<Record<keyof UsersFilters, string>> = {};

  for (const key of USERS_FILTER_FIELDS) {
    const normalizedValue = normalizeFilterValue(values[key]);

    if (normalizedValue) {
      activeFilters[key] = normalizedValue;
    }
  }

  return Object.keys(activeFilters).length > 0 ? (activeFilters as UsersFilters) : null;
}

/**
 * Сравнивает два набора фильтров
 */
export function areFiltersEqual(first: UsersFilters | null, second: UsersFilters | null): boolean {
  const firstNormalized = (buildActiveFilters(first ?? {}) ?? {}) as Partial<
    Record<keyof UsersFilters, string>
  >;
  const secondNormalized = (buildActiveFilters(second ?? {}) ?? {}) as Partial<
    Record<keyof UsersFilters, string>
  >;

  const keys = new Set<keyof UsersFilters>([
    ...(Object.keys(firstNormalized) as Array<keyof UsersFilters>),
    ...(Object.keys(secondNormalized) as Array<keyof UsersFilters>)
  ]);

  for (const key of keys) {
    if ((firstNormalized[key] ?? '') !== (secondNormalized[key] ?? '')) {
      return false;
    }
  }

  return true;
}

/**
 * Нормализует параметр запроса 
 */
export function normalizeQueryParam(value: string | null): string {
  return value?.trim() ?? '';
}

/**
 * Пересекает несколько массивов пользователей по ID
 * Возвращает пользователей, которые присутствуют во всех массивах
 * Необходимо для фильтрации по нескольким параметрам,
 * так как бэкенд позволяет фильтровать только по одному параметру за запрос
 */
export function intersectUsersByIds<T extends { id: number }>(resultSets: T[][]): T[] {
  const [firstSet, ...otherSets] = resultSets;

  if (!firstSet) {
    return [];
  }

  const matchingIds = new Set(firstSet.map((user) => user.id));

  for (const usersSet of otherSets) {
    const currentIds = new Set(usersSet.map((user) => user.id));

    for (const id of [...matchingIds]) {
      if (!currentIds.has(id)) {
        matchingIds.delete(id);
      }
    }
  }

  return firstSet.filter((user) => matchingIds.has(user.id));
}
