import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadChildren: () => import('./modules/auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadChildren: () => import('./modules/auth/register/register').then((m) => m.RegisterComponent),
  },
  {
    path: 'appointments',
    loadChildren: () =>
      import('./modules/appointments/appointments.module').then((m) => m.AppointmentsModule),
    children : [
        {
            path : '',
            loadChildren : () => import('./modules/appointments/component/date-select/date-select').then((m) => m.DateSelect)
        },

    ]
  },
  {
    path: 'doctors',
    loadChildren: () => import('./modules/doctors/doctors.module').then((m) => m.DoctorsModule),
  },
  {
    path: 'payments',
    loadChildren: () => import('./modules/payments/payments.module').then((m) => m.PaymentsModule),
    children: [
      {
        path: 'payment-form',
        loadChildren: () =>
          import('./modules/payments/component/payment-form/payment-form').then(
            (m) => m.PaymentForm,
          ),
      },
      {
        path: 'payment-method',
        loadChildren: () =>
          import('./modules/payments/component/payment-method/payment-method').then(
            (m) => m.PaymentMethod,
          ),
      },
      {
        path: 'payment-status',
        loadChildren: () =>
          import('./modules/payments/component/payment-status/payment-status').then(
            (m) => m.PaymentStatus,
          ),
      },
      {
        path: 'payment-summary',
        loadChildren: () =>
          import('./modules/payments/component/payment-summary/payment-summary').then(
            (m) => m.PaymentSummary,
          ),
      },
      {
        path: 'checkout',
        loadChildren: () =>
          import('./modules/payments/pages/payment-checkout/payment-checkout').then(
            (m) => m.PaymentCheckout,
          ),
      },
      {
        path: 'history',
        loadChildren: () =>
          import('./modules/payments/pages/payment-history/payment-history').then(
            (m) => m.PaymentHistory,
          ),
      },
      {
        path: 'result',
        loadChildren: () =>
          import('./modules/payments/pages/payment-result/payment-result').then(
            (m) => m.PaymentResult,
          ),
      },
    ],
  },
  {
    path: 'medical-records',
    loadChildren: () =>
      import('./modules/medical-records/medical-records.module').then(
        (m) => m.MedicalRecordsModule,
      ),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
//   {
//     path: '**',
//     redirectTo: 'appointments',
//   },
];
