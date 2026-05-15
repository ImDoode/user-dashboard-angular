import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';

import { UsersFiltersComponent } from './users-filters.component';

describe('UsersFiltersComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersFiltersComponent]
    }).compileComponents();
  });

  it('patches initial filters into the form without emitting', () => {
    const fixture = TestBed.createComponent(UsersFiltersComponent);
    fixture.componentRef.setInput('initialFilters', {
      query: 'john',
      age: '31',
      gender: 'male',
      city: 'Phoenix'
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.form.getRawValue()).toEqual({
      query: 'john',
      age: '31',
      gender: 'male',
      city: 'Phoenix'
    });
  });

  it('emits normalized filters when the user edits the form', async () => {
    const fixture = TestBed.createComponent(UsersFiltersComponent);
    fixture.detectChanges();

    const applySpy = vi.fn();
    fixture.componentInstance.applyFilters.subscribe(applySpy);

    fixture.componentInstance.form.patchValue({
      query: '  Jane  ',
      age: '32',
      gender: 'female',
      city: '  Boston '
    });

    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(applySpy).toHaveBeenCalledTimes(1);
    expect(applySpy).toHaveBeenCalledWith({
      query: 'Jane',
      age: '32',
      gender: 'female',
      city: 'Boston'
    });
  });

  it('resets the form and emits a reset event', () => {
    const fixture = TestBed.createComponent(UsersFiltersComponent);
    fixture.detectChanges();

    const resetSpy = vi.fn();
    fixture.componentInstance.resetFilters.subscribe(resetSpy);

    fixture.componentInstance.form.patchValue({
      query: 'John',
      age: '20',
      gender: 'male',
      city: 'Berlin'
    });
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('.users-filters__button'))
      .nativeElement as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    expect(resetSpy).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.form.getRawValue()).toEqual({
      query: '',
      age: '',
      gender: '',
      city: ''
    });
  });
});