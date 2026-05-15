import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { vi } from 'vitest';

import { User } from '../../../../core/models/user.models';
import { UsersService } from '../../../../core/services/users.service';
import { UsersPageComponent } from './users-page.component';

function buildUser(id: number, firstName: string, city: string): User {
  return {
    id,
    firstName,
    lastName: 'User',
    maidenName: 'User',
    age: 30,
    gender: 'female',
    email: `${firstName.toLowerCase()}@example.com`,
    phone: '+1 555 0100',
    username: `${firstName.toLowerCase()}.user`,
    birthDate: '1995-01-01',
    image: 'avatar.png',
    bloodGroup: 'A+',
    height: 170,
    weight: 60,
    eyeColor: 'brown',
    hair: { color: 'brown', type: 'straight' },
    ip: '127.0.0.1',
    address: {
      address: 'Main street 1',
      city,
      state: 'MA',
      stateCode: 'MA',
      postalCode: '02108',
      coordinates: { lat: 42.0, lng: -71.0 },
      country: 'United States'
    },
    macAddress: '00:00:00:00:00:00',
    university: 'MIT',
    bank: {
      cardExpire: '12/28',
      cardNumber: '1234',
      cardType: 'Visa',
      currency: 'USD',
      iban: 'IBAN'
    },
    company: {
      department: 'Engineering',
      name: 'Acme',
      title: 'Developer',
      address: {
        address: 'Work street 1',
        city,
        state: 'MA',
        stateCode: 'MA',
        postalCode: '02108',
        coordinates: { lat: 42.0, lng: -71.0 },
        country: 'United States'
      }
    },
    ein: '11-1111111',
    ssn: '111-11-1111',
    userAgent: 'test-agent',
    crypto: { coin: 'BTC', wallet: 'wallet', network: 'network' },
    role: 'user'
  };
}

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
    const jane = buildUser(1, 'Jane', 'Boston');

    usersServiceStub.filterAllUsers.mockImplementation((key: string) => {
      if (key === 'age') {
        return of([jane]);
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