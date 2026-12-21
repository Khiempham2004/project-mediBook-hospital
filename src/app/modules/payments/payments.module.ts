import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PaymentsComponent } from './payments.component';
import { PaymentsService } from '../../cors/services/payments.service';
import { PaymentForm } from './component/payment-form/payment-form';
import { PaymentMethod } from './component/payment-method/payment-method';
import { PaymentStatus } from './component/payment-status/payment-status';
import { PaymentSummary } from './component/payment-summary/payment-summary';
import { PaymentCheckout } from './pages/payment-checkout/payment-checkout';
import { PaymentHistory } from './pages/payment-history/payment-history';
import { PaymentResult } from './pages/payment-result/payment-result';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';

@NgModule({
  imports: [
    CommonModule,
    NzDatePickerModule,
    NzInputModule,
    NzSelectModule,
    RouterModule.forChild([{ path: '', component: PaymentsComponent }]),
  ],
  declarations: [
    PaymentsComponent,
    PaymentForm,
    PaymentMethod,
    PaymentStatus,
    PaymentSummary,
    PaymentCheckout,
    PaymentHistory,
    PaymentResult,
  ],
  providers: [PaymentsComponent],
})
export class PaymentsModule {}
