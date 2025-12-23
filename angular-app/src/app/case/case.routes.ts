import { Routes } from '@angular/router';
import { CaseListComponent } from './case-list/case-list.component';
import { CaseDetailComponent } from './case-detail/case-detail.component';
import { CaseCreateComponent } from './case-create/case-create.component';
import { CaseEditComponent } from './case-edit/case-edit.component';
import { caseEditGuard } from '../guards/case-edit.guard';

export const CASE_ROUTES: Routes = [
  {
    path: '',
    component: CaseListComponent,
  },
  {
    path: 'create',
    component: CaseCreateComponent,
  },
  {
    path: ':id/edit',
    component: CaseEditComponent,
    canActivate: [caseEditGuard],
  },
  {
    path: ':id',
    component: CaseDetailComponent,
  },
];
