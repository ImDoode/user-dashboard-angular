import { UsersFilters } from '../components/users-filters/users-filters.model';

type FilterRequestMode = 'search' | 'filter';

export const USERS_PAGE_CONSTANTS = {
  PAGE_SIZE: 14,
  LOAD_MORE_THRESHOLD_PX: 240,
  ITEM_SIZE_PX: 110
} as const;

export const USERS_SERVICE_CONSTANTS = {
  PAGE_SIZE: 50,
  CACHE_TTL_MS: 5 * 60 * 1000
} as const;

export const FILTER_KEYS = {
  QUERY: 'query',
  AGE: 'age',
  GENDER: 'gender',
  CITY: 'address.city'
} as const;

export const USERS_FILTER_CONFIG = {
  query: {
    defaultValue: '',
    requestMode: 'search' as FilterRequestMode,
    apiKey: FILTER_KEYS.QUERY
  },
  age: {
    defaultValue: '',
    requestMode: 'filter' as FilterRequestMode,
    apiKey: FILTER_KEYS.AGE
  },
  gender: {
    defaultValue: '',
    requestMode: 'filter' as FilterRequestMode,
    apiKey: FILTER_KEYS.GENDER
  },
  city: {
    defaultValue: '',
    requestMode: 'filter' as FilterRequestMode,
    apiKey: FILTER_KEYS.CITY
  }
} as const satisfies Record<keyof UsersFilters, {
  defaultValue: string;
  requestMode: FilterRequestMode;
  apiKey: string;
}>;

export const USERS_FILTER_FIELDS = Object.keys(USERS_FILTER_CONFIG) as Array<keyof UsersFilters>;

export const FILTER_DEFAULT_VALUES: Record<keyof UsersFilters, string> = {
  query: USERS_FILTER_CONFIG.query.defaultValue,
  age: USERS_FILTER_CONFIG.age.defaultValue,
  gender: USERS_FILTER_CONFIG.gender.defaultValue,
  city: USERS_FILTER_CONFIG.city.defaultValue
};

export const FILTER_ERROR_MESSAGES = {
  LOAD_USERS: 'Не удалось загрузить список пользователей.',
  LOAD_USERS_FILTERED: 'Не удалось загрузить пользователей по выбранным фильтрам.',
  LOAD_MORE: 'Не удалось догрузить список пользователей.',
  LOAD_USER_DETAILS: 'Не удалось загрузить данные пользователя.',
  INVALID_USER_ID: 'Некорректный идентификатор пользователя.'
} as const;
