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
        data: { 
          roles: ['admin'],
          menuTitle : 'Quản trị hệ thống', 
        },
        children: [
          {
            path: '',
            pathMatch: 'full',
            data : {menuTitle : 'Tổng quan'},
            loadComponent: () =>
              import('./layout/app-layout/dashboard-home').then((m) => m.DashboardHome),
          },
          {
            path: 'appointments',
            data : {menuTitle : 'Quản lý lịch khám'},
            loadComponent: () =>
              import('./modules/appointments/pages/admin-appointments/admin-appointments.component').then(
                (m) => m.AdminAppointmentsComponent,
              ),
          },
          {
            path: 'doctors',
            data : {menuTitle : 'Quản lý bác sĩ'},
            loadChildren: () =>
              import('./modules/doctors/doctors.module').then((m) => m.DoctorsModule),
          },
          {
            path: 'medical-records',
            data : {menuTitle : 'Quản lý hồ sơ bệnh án'},
            loadChildren: () =>
              import('./modules/medical-records/medical-records.module').then(
                (m) => m.MedicalRecordsModule,
              ),
          },
          {
            path: 'prescriptions',
            data : {menuTitle : 'Quản lý đơn thuốc'},
            loadComponent: () =>
              import('./modules/prescriptions/prescriptions.component').then(
                (m) => m.PrescriptionsComponent,
              ),
          },
          {
            path: 'lab-orders',
            data : {menuTitle : 'Quản lý xét nghiệm'},
            loadComponent: () =>
              import('./modules/lab-orders/lab-orders.component').then((m) => m.LabOrdersComponent),
          },
          {
            path: 'staff',
            data : {menuTitle : 'Quản lý nhân viên'},
            loadComponent: () =>
              import('./modules/staff/staff-management/staff-management.component').then(
                (m) => m.StaffManagementComponent,
              ),
          },
          {
            path: 'payments',
            data : {menuTitle : 'Quản lý thanh toán'},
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
        data: { roles: ['doctor'] ,
        menuTitle : 'Bác sĩ'
         },
        children: [
          {
            path: '',
            pathMatch: 'full',
            data : { menuTitel : 'Tổng quan'},
            loadComponent: () =>
              import('./layout/app-layout/dashboard-home').then((m) => m.DashboardHome),
          },
          {
            path: 'appointments',
            data : { menuTitel : 'Lịch khám của tôi'},
            loadComponent: () =>
              import('./modules/appointments/pages/doctor-visits/doctor-visits.component').then(
                (m) => m.DoctorVisitsComponent,
              ),
          },
          {
            path: 'medical-records',
            data : { menuTitel : 'Hồ sơ bệnh án'},
            loadChildren: () =>
              import('./modules/medical-records/medical-records.module').then(
                (m) => m.MedicalRecordsModule,
              ),
          },
          {
            path: 'prescriptions',
            data : { menuTitel : 'Kê đơn thuốc'},
            loadComponent: () =>
              import('./modules/prescriptions/prescriptions.component').then(
                (m) => m.PrescriptionsComponent,
              ),
          },
          {
            path: 'lab-orders',
            data : { menuTitel : 'Chỉ định xét nghiệm'},
            loadComponent: () =>
              import('./modules/lab-orders/lab-orders.component').then((m) => m.LabOrdersComponent),
          },
          {
            path: 'payments',
            data : { menuTitel : 'Thanh toán'},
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
        data: { roles: ['patient'] , menuTitle : 'Bệnh nhân'},
        children: [
          {
            path: '',
            pathMatch: 'full',
            data : { menuTitel : 'Tổng quan'},
            loadComponent: () =>
              import('./layout/app-layout/dashboard-home').then((m) => m.DashboardHome),
          },
          {
            path: 'appointments',
            data : { menuTitel : 'Lịch khám'},
            loadChildren: () =>
              import('./modules/appointments/appointments.module').then(
                (m) => m.AppointmentsModule,
              ),
          },
          {
            path: 'medical-records',
            data : { menuTitel : 'Hồ sơ bệnh án'},
            loadComponent: () =>
              import('./modules/medical-records/patient-medical-records.component').then(
                (m) => m.PatientMedicalRecordsComponent,
              ),
          },
          {
            path: 'prescriptions',
            data : { menuTitel : 'Đơn thuốc của tôi'},
            loadComponent: () =>
              import('./modules/prescriptions/prescriptions.component').then(
                (m) => m.PrescriptionsComponent,
              ),
          },
          {
            path: 'lab-orders',
            data : { menuTitel : 'Kết quả xét nghiệm'},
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
        data: { roles: ['receptionist'] , menuTitel : 'Lễ tân' },
        children: [
          {
            path: '',
            pathMatch: 'full',
            data : {menuTitle : 'Tổng quan lễ tân'},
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
        data: { roles: ['nurse'] , menuTitle : 'Điều dưỡng'},
        children: [
          {
            path: '',
            pathMatch: 'full',
            data : {menuTitle : 'Tổng quan điều dưỡng'},
            loadComponent: () =>
              import('./modules/staff/nurse-dashboard.component').then(
                (m) => m.NurseDashboardComponent,
              ),
          },
          {
            path: 'payments',
            data : { menuTitle : 'Thanh toán'},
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
