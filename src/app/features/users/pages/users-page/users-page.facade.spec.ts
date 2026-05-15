import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { vi } from 'vitest';

import { UsersService } from '../../../../core/services/users.service';
import { UsersPageFacade } from './users-page.facade';
import { buildUser } from './users-page.spec-helpers';

describe('UsersPageFacade', () => {
  const queryParamMap$ = new BehaviorSubject(convertToParamMap({ age: '29', city: 'Phoenix' }));
  const usersServiceStub = {
    getUsers: vi.fn(),
    searchAllUsers: vi.fn(),
    filterAllUsers: vi.fn(),
    getAllUsersList: vi.fn()
  };

  beforeEach(() => {
    queryParamMap$.next(convertToParamMap({ age: '29', city: 'Phoenix' }));

    usersServiceStub.getUsers.mockReset();
    usersServiceStub.searchAllUsers.mockReset();
    usersServiceStub.filterAllUsers.mockReset();
    usersServiceStub.getAllUsersList.mockReset();

    TestBed.configureTestingModule({
      providers: [
        UsersPageFacade,
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: queryParamMap$.asObservable(),
            firstChild: {
              snapshot: {
                paramMap: convertToParamMap({ id: '1' })
              }
            }
          }
        },
        { provide: UsersService, useValue: usersServiceStub }
      ]
    });
  });

  it('intersects users from multiple active filters and updates derived state', () => {
    const emily = buildUser();
    const anotherPhoenixUser = buildUser({
      id: 2,
      firstName: 'Sophia',
      age: 41,
      email: 'sophia.miles@x.dummyjson.com'
    });

    usersServiceStub.filterAllUsers.mockImplementation((key: string, value: string) => {
      if (key === 'age' && value === '29') {
        return of([emily]);
      }

      if (key === 'address.city' && value === 'Phoenix') {
        return of([emily, anotherPhoenixUser]);
      }

      return of([]);
    });

    const facade = TestBed.inject(UsersPageFacade);

    expect(usersServiceStub.filterAllUsers).toHaveBeenCalledWith('age', '29');
    expect(usersServiceStub.filterAllUsers).toHaveBeenCalledWith('address.city', 'Phoenix');
    expect(facade.users().map((user) => user.id)).toEqual([1]);
    expect(facade.total()).toBe(1);
    expect(facade.activeFilters()).toEqual({ age: '29', city: 'Phoenix' });
    expect(facade.isDetailsOpen()).toBeTruthy();
    expect(facade.openedUserId()).toBe(1);
    expect(facade.loading()).toBeFalsy();
  });
});