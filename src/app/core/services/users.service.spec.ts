import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { environment } from '../../../environments/environment';
import { USER_LIST_SELECT_FIELDS, UserListItem } from '../models/user.models';
import { UsersService } from './users.service';
import { FILTER_KEYS } from '../../features/users/constants/users.constants';

function buildUser(id: number, name: string): UserListItem {
  return {
    id,
    firstName: name,
    lastName: 'User',
    age: 30,
    gender: 'female',
    email: `${name.toLowerCase()}@example.com`,
    image: 'avatar.png',
    address: {
      address: 'Main street 1',
      city: 'Boston',
      stateCode: 'MA',
      postalCode: '02108'
    },
    company: {
      name: 'Acme',
      title: 'Developer'
    }
  };
}

describe('UsersService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
  });

  it('requests filtered users by key/value with normalized value', () => {
    const service = TestBed.inject(UsersService);
    const http = TestBed.inject(HttpTestingController);

    let users: UserListItem[] | undefined;

    service.filterAllUsers(FILTER_KEYS.CITY, ' Boston ').subscribe((value) => {
      users = value;
    });

    const request = http.expectOne((candidate) =>
      candidate.url === `${environment.api.baseUrl}${environment.api.endpoints.users.filter}` &&
      candidate.params.get('key') === FILTER_KEYS.CITY &&
      candidate.params.get('value') === 'Boston' &&
      candidate.params.get('limit') === '50' &&
      candidate.params.get('skip') === '0' &&
      candidate.params.get('select') === USER_LIST_SELECT_FIELDS.join(',')
    );

    request.flush({
      users: [buildUser(1, 'Jane')],
      total: 1,
      skip: 0,
      limit: 30
    });

    expect(users?.[0]?.firstName).toBe('Jane');
    http.verify();
  });

  it('requests search endpoint with normalized query', () => {
    const service = TestBed.inject(UsersService);
    const http = TestBed.inject(HttpTestingController);

    let users: UserListItem[] | undefined;

    service.searchAllUsers('  Jane ').subscribe((value) => {
      users = value;
    });

    const request = http.expectOne((candidate) =>
      candidate.url === `${environment.api.baseUrl}${environment.api.endpoints.users.search}` &&
      candidate.params.get('q') === 'Jane' &&
      candidate.params.get('limit') === '50' &&
      candidate.params.get('skip') === '0' &&
      candidate.params.get('select') === USER_LIST_SELECT_FIELDS.join(',')
    );

    request.flush({
      users: [buildUser(1, 'Jane')],
      total: 1,
      skip: 0,
      limit: 50
    });

    expect(users?.[0]?.firstName).toBe('Jane');
    http.verify();
  });

  it('requests users page with limit and skip params', () => {
    const service = TestBed.inject(UsersService);
    const http = TestBed.inject(HttpTestingController);

    let responseUsers: UserListItem[] | undefined;

    service.getUsers(20, 40).subscribe((response) => {
      responseUsers = response.users;
    });

    const request = http.expectOne((candidate) =>
      candidate.url === `${environment.api.baseUrl}${environment.api.endpoints.users.list}` &&
      candidate.params.get('limit') === '20' &&
      candidate.params.get('skip') === '40' &&
      candidate.params.get('select') === USER_LIST_SELECT_FIELDS.join(',')
    );

    request.flush({
      users: [buildUser(2, 'John')],
      total: 100,
      skip: 40,
      limit: 20
    });

    expect(responseUsers?.[0]?.firstName).toBe('John');
    http.verify();
  });

  it('collects multiple pages for all users list', () => {
    const service = TestBed.inject(UsersService);
    const http = TestBed.inject(HttpTestingController);

    let users: UserListItem[] | undefined;

    service.getAllUsersList().subscribe((value) => {
      users = value;
    });

    const firstRequest = http.expectOne((candidate) =>
      candidate.url === `${environment.api.baseUrl}${environment.api.endpoints.users.list}` &&
      candidate.params.get('limit') === '50' &&
      candidate.params.get('skip') === '0' &&
      candidate.params.get('select') === USER_LIST_SELECT_FIELDS.join(',')
    );

    firstRequest.flush({
      users: [buildUser(1, 'Jane')],
      total: 55,
      skip: 0,
      limit: 50
    });

    const secondRequest = http.expectOne((candidate) =>
      candidate.url === `${environment.api.baseUrl}${environment.api.endpoints.users.list}` &&
      candidate.params.get('limit') === '50' &&
      candidate.params.get('skip') === '50' &&
      candidate.params.get('select') === USER_LIST_SELECT_FIELDS.join(',')
    );

    secondRequest.flush({
      users: [buildUser(2, 'John')],
      total: 55,
      skip: 50,
      limit: 50
    });

    expect(users?.map((user) => user.id)).toEqual([1, 2]);
    http.verify();
  });
});