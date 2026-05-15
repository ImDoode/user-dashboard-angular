export interface UsersResponse<TUser = UserListItem> {
  users: TUser[];
  total: number;
  skip: number;
  limit: number;
}

export interface UserAddress {
  address: string;
  city: string;
  stateCode: string;
  postalCode: string;
}

export interface UserCompany {
  name: string;
  title: string;
}

export interface UserListItem {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  email: string;
  image: string;
  address: UserAddress;
  company: UserCompany;
}

export const USER_LIST_SELECT_FIELDS = [
  'id',
  'firstName',
  'lastName',
  'age',
  'image',
  'email',
  'gender',
  'address',
  'company'
] as const satisfies readonly (keyof UserListItem)[];

export interface UserDetails {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  phone: string;
  image: string;
  address: UserAddress;
  company: UserCompany;
  university: string;
  role: string;
}

export const USER_DETAILS_SELECT_FIELDS = [
  'id',
  'firstName',
  'lastName',
  'image',
  'email',
  'phone',
  'role',
  'company',
  'address',
  'age',
  'university'
] as const satisfies readonly (keyof UserDetails)[];
