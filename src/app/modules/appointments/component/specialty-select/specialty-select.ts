import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-specialty-select',
  templateUrl: './specialty-select.html',
  styleUrl: './specialty-select.css',
  standalone: false,
})
export class SpecialtySelect {
  @Input() specialties: string[] = [];
  @Input() value = '';
  @Input() loading = false;
  @Input() error = '';
  @Output() valueChange = new EventEmitter<string>();
}
