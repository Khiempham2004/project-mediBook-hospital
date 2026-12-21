import { Routes } from '@angular/router';
import { AppLayout } from './layout/app-layout/app-layout';
import { authGuard } from './cors/guards/auth.guard';
import { roleGuard } from './cors/guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./modules/auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./modules/auth/register/register').then((m) => m.RegisterComponent),
  },
  {
    path: '',
    component: AppLayout,
    canActivate: [authGuard],
    children: [
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('./layout/app-layout/dashboard-home').then((m) => m.DashboardHome),
          },
          {
            path: 'appointments',
            loadChildren: () =>
              import('./modules/appointments/appointments.module').then(
                (m) => m.AppointmentsModule,
              ),
          },
          {
            path: 'doctors',
            loadChildren: () =>
              import('./modules/doctors/doctors.module').then((m) => m.DoctorsModule),
          },
          {
            path: 'medical-records',
            loadComponent: () =>
              import('./modules/medical-records/medical-records.component').then(
                (m) => m.MedicalRecordsComponent,
              ),
          },
          {
            path: 'payments',
            loadComponent: () =>
              import('./modules/payments/payments.component').then((m) => m.PaymentsComponent),
          },
        ],
      },

      // DOCTOR
      {
        path: 'doctor',
        canActivate: [roleGuard],
        data: { roles: ['doctor'] },
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('./layout/app-layout/dashboard-home').then((m) => m.DashboardHome),
          },
          {
            path: 'appointments',
            loadChildren: () =>
              import('./modules/appointments/appointments.module').then(
                (m) => m.AppointmentsModule,
              ),
          },
        ],
      },

      // PATIENT
      {
        path: 'patient',
        canActivate: [roleGuard],
        data: { roles: ['patient'] },
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('./layout/app-layout/dashboard-home').then((m) => m.DashboardHome),
          },
          {
            path: 'appointments',
            loadChildren: () =>
              import('./modules/appointments/appointments.module').then(
                (m) => m.AppointmentsModule,
              ),
          },
          {
            path: 'payments',
            loadComponent: () =>
              import('./modules/payments/payments.component').then((m) => m.PaymentsComponent),
          },
        ],
      },
      // Đường dẫn mặc định sau khi đăng nhập
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'login',
      },
    ],
  },
  // Đường dẫn không tồn tại
  {
    path: '**',
    redirectTo: 'login',
  },
];
