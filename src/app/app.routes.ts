import { Routes } from '@angular/router';
import { AppLayout } from './layout/app-layout/app-layout';
import { authGuard } from './cors/guards/auth.guard';
import { roleGuard } from './cors/guards/role.guard';
import { DoctorLayout } from './layout/doctor-layout/doctor-layout';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login',
  },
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
    canActivate: [authGuard],
    children: [
      {
        path: 'admin',
        component: AppLayout,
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
            loadComponent: () =>
              import('./modules/appointments/pages/admin-appointments/admin-appointments.component').then(
                (m) => m.AdminAppointmentsComponent,
              ),
          },
          {
            path: 'doctors',
            loadChildren: () =>
              import('./modules/doctors/doctors.module').then((m) => m.DoctorsModule),
          },
          {
            path: 'medical-records',
            loadChildren: () =>
              import('./modules/medical-records/medical-records.module').then(
                (m) => m.MedicalRecordsModule,
              ),
          },
          {
            path: 'prescriptions',
            loadComponent: () =>
              import('./modules/prescriptions/prescriptions.component').then(
                (m) => m.PrescriptionsComponent,
              ),
          },
          {
            path: 'lab-orders',
            loadComponent: () =>
              import('./modules/lab-orders/lab-orders.component').then((m) => m.LabOrdersComponent),
          },
          {
            path: 'staff',
            loadComponent: () =>
              import('./modules/staff/staff-management/staff-management.component').then(
                (m) => m.StaffManagementComponent,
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
        component: DoctorLayout,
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
            loadComponent: () =>
              import('./modules/appointments/pages/doctor-visits/doctor-visits.component').then(
                (m) => m.DoctorVisitsComponent,
              ),
          },
          {
            path: 'medical-records',
            loadComponent: () =>
              import('./modules/medical-records/medical-records.component').then(
                (m) => m.MedicalRecordsComponent,
              ),
          },
          {
            path: 'prescriptions',
            loadComponent: () =>
              import('./modules/prescriptions/prescriptions.component').then(
                (m) => m.PrescriptionsComponent,
              ),
          },
          {
            path: 'lab-orders',
            loadComponent: () =>
              import('./modules/lab-orders/lab-orders.component').then((m) => m.LabOrdersComponent),
          },
          {
            path: 'payments',
            loadComponent: () =>
              import('./modules/payments/payments.component').then((m) => m.PaymentsComponent),
          },
        ],
      },

      // PATIENT
      {
        path: 'patient',
        component: AppLayout,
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
            path: 'medical-records',
            loadComponent: () =>
              import('./modules/medical-records/patient-medical-records.component').then(
                (m) => m.PatientMedicalRecordsComponent,
              ),
          },
          {
            path: 'prescriptions',
            loadComponent: () =>
              import('./modules/prescriptions/prescriptions.component').then(
                (m) => m.PrescriptionsComponent,
              ),
          },
          {
            path: 'lab-orders',
            loadComponent: () =>
              import('./modules/lab-orders/lab-orders.component').then((m) => m.LabOrdersComponent),
          },
          {
            path: 'payments',
            loadChildren: () =>
              import('./modules/payments/payments.module').then((m) => m.PaymentsModule),
          },
        ],
      },
      // Đường dẫn mặc định sau khi đăng nhập
      {
        path: 'receptionist',
        component: AppLayout,
        canActivate: [roleGuard],
        data: { roles: ['receptionist'] },
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('./modules/staff/receptionist-dashboard.component').then(
                (m) => m.ReceptionistDashboardComponent,
              ),
          },
        ],
      },
      {
        path: 'nurse',
        component: AppLayout,
        canActivate: [roleGuard],
        data: { roles: ['nurse'] },
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () =>
              import('./modules/staff/nurse-dashboard.component').then(
                (m) => m.NurseDashboardComponent,
              ),
          },
          {
            path: 'payments',
            loadComponent: () =>
              import('./modules/payments/payments.component').then((m) => m.PaymentsComponent),
          },
        ],
      },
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
