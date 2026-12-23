import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DoctorOption } from '../../../../cors/services/appointment.service';

@Component({
  selector: 'app-doctor-select',
  templateUrl: './doctor-select.html',
  styleUrl: './doctor-select.css',
  standalone: false,
})
export class DoctorSelect {
  @Input() doctors: DoctorOption[] = [];
  @Input() value = '';
  @Input() loading = false;
  @Input() disabled = false;
  @Input() error = '';
  @Output() valueChange = new EventEmitter<string>();
}
