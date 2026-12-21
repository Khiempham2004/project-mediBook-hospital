import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzInputModule } from 'ng-zorro-antd/input';
import { MedicalRecordService } from '../../cors/services/medical-record.service';
import { MedicalRecordsComponent } from './medical-records.component';
import { DiagnosisInfo } from './component/diagnosis-info/diagnosis-info';
import { MedicalRecordCard } from './component/medical-record-card/medical-record-card';
import { MedicalRecordFilter } from './component/medical-record-filter/medical-record-filter';
import { PrescriptionInfo } from './component/prescription-info/prescription-info';
import { MedicalRecordCreate } from './pages/medical-record-create/medical-record-create';
import { MedicalRecordDetail } from './pages/medical-record-detail/medical-record-detail';
import { MedicalRecordList } from './pages/medical-record-list/medical-record-list';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild([{ path: '', component: MedicalRecordsComponent }]),
    NzSelectModule,
    NzDatePickerModule,
    NzInputModule,
  ],
  declarations: [
    MedicalRecordsComponent,
    DiagnosisInfo,
    MedicalRecordCard,
    MedicalRecordFilter,
    PrescriptionInfo,
    MedicalRecordCreate,
    MedicalRecordDetail,
    MedicalRecordList,
  ],
  providers: [MedicalRecordService],
})
export class MedicalRecordsModule {}
