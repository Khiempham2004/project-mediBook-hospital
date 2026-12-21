import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MedicalRecordsComponent } from './medical-records.component';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzInputModule } from 'ng-zorro-antd/input';
import { MedicalRecordService } from '../../cors/services/medical-record.service';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: MedicalRecordsComponent }]),
    NzSelectModule,
    NzDatePickerModule,
    NzInputModule,
  ],
  declarations: [MedicalRecordsComponent],
  providers : [MedicalRecordService]
})
export class MedicalRecordsModule {}
