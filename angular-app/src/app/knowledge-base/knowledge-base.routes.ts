import { Routes } from '@angular/router';
import { KbListComponent } from './kb-list/kb-list.component';
import { KbDetailComponent } from './kb-detail/kb-detail.component';
import { KbCreateComponent } from './kb-create/kb-create.component';

export const KB_ROUTES: Routes = [
  {
    path: '',
    component: KbListComponent,
  },
  {
    path: 'create',
    component: KbCreateComponent,
  },
  {
    path: ':id',
    component: KbDetailComponent,
  },
];
