import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TimeSlot } from '../../../../cors/services/appointment.service';

@Component({
  selector: 'app-time-slot-select',
  styleUrl: './time-slot-select.css',
  templateUrl: './time-slot-select.html',
  standalone : false
})
export class TimeSlotSelect {
  @Input() slots : TimeSlot[] = [];
  @Input() value = '';
  @Input() loading = false;
  @Input() disabled = false;
  @Input() error = '';

  @Output() valueChange = new EventEmitter<string>();

  get availableSlots() :TimeSlot[] {
    return this.slots.filter(slot => slot.available)
  }
}
