import { UserListItem } from '../../../../core/models/user.models';

export function buildUser(overrides: Partial<UserListItem> = {}): UserListItem {
  const baseUser: UserListItem = {
    id: 1,
    firstName: 'Emily',
    lastName: 'Johnson',
    age: 29,
    gender: 'female',
    email: 'emily.johnson@x.dummyjson.com',
    image: 'https://dummyjson.com/icon/emilys/128',
    address: {
      address: '626 Main Street',
      city: 'Phoenix',
      stateCode: 'MS',
      postalCode: '29112'
    },
    company: {
      name: 'Dooley, Kozey and Cronin',
      title: 'Sales Manager'
    }
  };

  return {
    ...baseUser,
    ...overrides,
    address: {
      ...baseUser.address,
      ...overrides.address
    },
    company: {
      ...baseUser.company,
      ...overrides.company
    }
  };
}