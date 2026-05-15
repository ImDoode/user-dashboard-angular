import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { vi } from 'vitest';

import { UsersService } from '../../../../core/services/users.service';
import { UsersPageComponent } from './users-page.component';
import { buildUser } from './users-page.spec-helpers';

describe('UsersPageComponent', () => {
  const queryParamMap$ = new BehaviorSubject(convertToParamMap({ age: '30' }));
  const usersServiceStub = {
    getUsers: vi.fn(),
    searchAllUsers: vi.fn(),
    filterAllUsers: vi.fn(),
    getAllUsersList: vi.fn()
  };

  beforeEach(async () => {
    queryParamMap$.next(convertToParamMap({ age: '30' }));

    usersServiceStub.getUsers.mockReset();
    usersServiceStub.searchAllUsers.mockReset();
    usersServiceStub.filterAllUsers.mockReset();
    usersServiceStub.getAllUsersList.mockReset();

    await TestBed.configureTestingModule({
      imports: [UsersPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: queryParamMap$.asObservable(),
            firstChild: {
              snapshot: {
                paramMap: convertToParamMap({ id: '7' })
              }
            }
          }
        },
        { provide: UsersService, useValue: usersServiceStub }
      ]
    }).compileComponents();
  });

  it('loads users by active filter and updates state', () => {
    const emily = buildUser({ age: 30 });

    usersServiceStub.filterAllUsers.mockImplementation((key: string) => {
      if (key === 'age') {
        return of([emily]);
      }

      return of([]);
    });

    const fixture = TestBed.createComponent(UsersPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;

    expect(usersServiceStub.filterAllUsers).toHaveBeenCalledWith('age', '30');
    expect(usersServiceStub.searchAllUsers).not.toHaveBeenCalled();
    expect(component.loading()).toBeFalsy();
    expect(component.users().map((user) => user.id)).toEqual([1]);
    expect(component.total()).toBe(1);
    expect(component.activeFilters()).toEqual({ age: '30' });
  });

  it('preserves filters when closing the drawer', () => {
    usersServiceStub.filterAllUsers.mockReturnValue(of([]));

    const fixture = TestBed.createComponent(UsersPageComponent);
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.componentInstance.closeDetails();

    expect(navigateSpy).toHaveBeenCalledWith(['/dashboard/users'], {
      queryParamsHandling: 'preserve'
    });
  });
});