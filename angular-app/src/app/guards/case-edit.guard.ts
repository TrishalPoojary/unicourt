import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CaseService } from '../case/services/case.service';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

export const caseEditGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const caseService = inject(CaseService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  const currentUser = authService.getCurrentUser();
  if (!currentUser) {
    return router.createUrlTree(['/login']);
  }

  if (authService.isAdmin()) {
    return true;
  }

  const caseId = route.paramMap.get('id');
  if (!caseId) {
    return router.createUrlTree(['/case']);
  }

  return caseService.getCaseById(Number(caseId)).pipe(
    map((caseItem) => {
      if (caseItem.createdBy === currentUser.id) {
        return true;
      }
      return router.createUrlTree(['/case']);
    }),
    catchError(() => {
      return of(router.createUrlTree(['/case']));
    })
  );
};
