import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { RouterLink, RouterOutlet } from '@angular/router';

import { UsersFilters } from '../../components/users-filters/users-filters.model';
import { UsersFiltersComponent } from '../../components/users-filters/users-filters.component';
import { UserListItem } from '../../../../core/models/user.models';
import { UsersPageFacade } from './users-page.facade';

@Component({
  selector: 'app-users-page',
  imports: [ScrollingModule, UsersFiltersComponent, RouterLink, RouterOutlet],
  providers: [UsersPageFacade],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.scss',
  host: {
    '(document:keydown.escape)': 'onEscapeKeydown()'
  },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UsersPageComponent {
  private readonly facade = inject(UsersPageFacade);

  readonly itemSize = this.facade.itemSize;
  readonly users = this.facade.users;
  readonly loading = this.facade.loading;
  readonly errorMessage = this.facade.errorMessage;
  readonly loadingMore = this.facade.loadingMore;
  readonly loadMoreErrorMessage = this.facade.loadMoreErrorMessage;
  readonly total = this.facade.total;
  readonly openedUserId = this.facade.openedUserId;
  readonly activeFilters = this.facade.activeFilters;
  readonly isDetailsOpen = this.facade.isDetailsOpen;
  readonly hasActiveFilters = this.facade.hasActiveFilters;

  trackByUserId(_: number, user: UserListItem): number {
    return user.id;
  }

  closeDetails(): void {
    this.facade.closeDetails();
  }

  applyFilters(filters: UsersFilters | null): void {
    this.facade.applyFilters(filters);
  }

  resetFilters(): void {
    this.facade.resetFilters();
  }

  onEscapeKeydown(): void {
    this.facade.closeDetailsOnEscape();
  }
}
