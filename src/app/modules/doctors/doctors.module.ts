import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { DoctorsComponent } from './doctors.component';
import { DoctorsService } from '../../cors/services/doctors.service';
import { DoctorCard } from './component/doctor-card/doctor-card';
import { DoctorFilter } from './component/doctor-filter/doctor-filter';
import { DoctorForm } from './component/doctor-form/doctor-form';

@NgModule({
  imports: [
    ReactiveFormsModule,
    CommonModule,
    FormsModule,
    NzAlertModule,
    NzButtonModule,
    NzFormModule,
    NzInputModule,
    NzInputNumberModule,
    NzModalModule,
    NzSelectModule,
    RouterModule.forChild([{ path: '', component: DoctorsComponent }]),
  ],
  declarations: [DoctorsComponent, DoctorCard, DoctorFilter, DoctorForm],
  providers : [DoctorsService]
})
export class DoctorsModule {}
