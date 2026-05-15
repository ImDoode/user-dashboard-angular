import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

import { UsersFilters } from './users-filters.model';
import { areFiltersEqual, buildActiveFilters } from '../../utils/filter.utils';
import { FILTER_DEFAULT_VALUES, USERS_FILTER_FIELDS } from '../../constants/users.constants';

type UsersFiltersFormControls = {
  [K in keyof UsersFilters]-?: FormControl<string>;
};

@Component({
  selector: 'app-users-filters',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './users-filters.component.html',
  styleUrl: './users-filters.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UsersFiltersComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly initialFilters = input<UsersFilters | null>(null);
  readonly applyFilters = output<UsersFilters | null>();
  readonly resetFilters = output<void>();

  readonly form = new FormGroup<UsersFiltersFormControls>(this.createFormControls());

  constructor() {
    this.setupAutoApplyFilters();

    effect(() => {
      const filters = this.initialFilters();
      this.form.patchValue(this.toFormValue(filters), { emitEvent: false });
    });
  }

  onReset(): void {
    this.form.reset({ ...FILTER_DEFAULT_VALUES });
    this.resetFilters.emit();
  }

  hasAnyValue(): boolean {
    return this.getFiltersFromForm() !== null;
  }

  private getFiltersFromForm(): UsersFilters | null {
    return buildActiveFilters(this.form.getRawValue());
  }

  private createFormControls(): UsersFiltersFormControls {
    return USERS_FILTER_FIELDS.reduce((controls, key) => {
      controls[key] = new FormControl(FILTER_DEFAULT_VALUES[key], { nonNullable: true });
      return controls;
    }, {} as UsersFiltersFormControls);
  }

  private toFormValue(filters: UsersFilters | null): Record<keyof UsersFilters, string> {
    const formValue = { ...FILTER_DEFAULT_VALUES };
    if (!filters) {
      return formValue;
    }
    for (const [key, value] of Object.entries(filters)) {
      formValue[key as keyof UsersFilters] = value ?? '';
    }
    return formValue;
  }

  private setupAutoApplyFilters(): void {
    this.form.valueChanges
      .pipe(
        debounceTime(350),
        map(() => this.getFiltersFromForm()),
        distinctUntilChanged((first, second) => areFiltersEqual(first, second)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((filters) => {
        this.applyFilters.emit(filters);
      });
  }
}
