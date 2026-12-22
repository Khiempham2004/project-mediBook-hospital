import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NursingService, NurseTask } from '../../cors/services/nursing.service';

@Component({ selector: 'app-nurse-dashboard', standalone: true, imports: [CommonModule, FormsModule], templateUrl: './nurse-dashboard.component.html', styleUrl: './staff-dashboard.css' })
export class NurseDashboardComponent implements OnInit {
  private api = inject(NursingService);
  tasks: NurseTask[] = []; loading = false; saving = false; error = ''; message = ''; selected?: NurseTask;
  form = { bloodPressure: '', temperature: '', heartRate: '', weight: '', careNotes: '' };
  ngOnInit() { this.load(); }
  load() { this.loading = true; this.api.getTasks().subscribe({ next: r => { this.tasks = r.data || []; this.loading = false; }, error: e => { this.error = e?.error?.message || 'Không thể tải danh sách phân công.'; this.loading = false; } }); }
  open(task: NurseTask) { this.selected = task; this.form = { bloodPressure: '', temperature: '', heartRate: '', weight: '', careNotes: '' }; }
  save() { if (!this.selected) return; this.saving = true; this.error = ''; const vitalSigns = { bloodPressure: this.form.bloodPressure, temperature: this.form.temperature, heartRate: this.form.heartRate, weight: this.form.weight }; this.api.addCare(this.selected._id, { vitalSigns, careNotes: this.form.careNotes }).subscribe({ next: () => { this.message = 'Đã lưu thông tin chăm sóc.'; this.saving = false; this.selected = undefined; this.load(); }, error: e => { this.error = e?.error?.message || 'Không thể lưu thông tin chăm sóc.'; this.saving = false; } }); }
}
