import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { distinctUntilChanged, map } from 'rxjs';

import { UserDetails } from '../../../../core/models/user.models';
import { UsersService } from '../../../../core/services/users.service';
import { FILTER_ERROR_MESSAGES } from '../../constants/users.constants';

@Component({
  selector: 'app-user-details-drawer',
  imports: [RouterLink],
  templateUrl: './user-details-drawer.component.html',
  styleUrl: './user-details-drawer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserDetailsDrawerComponent {
  private readonly usersService = inject(UsersService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly user = signal<UserDetails | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((userIdParam) => {
        this.loadUser(userIdParam);
      });
  }

  private loadUser(userIdParam: string | null): void {
    this.user.set(null);

    const userId = Number(userIdParam);

    if (!userIdParam || !Number.isInteger(userId) || userId <= 0) {
      this.errorMessage.set(FILTER_ERROR_MESSAGES.INVALID_USER_ID);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.usersService
      .getUserById(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (user) => {
          this.user.set(user);
          this.loading.set(false);
        },
        error: () => {
          this.errorMessage.set(FILTER_ERROR_MESSAGES.LOAD_USER_DETAILS);
          this.loading.set(false);
        }
      });
  }
}
