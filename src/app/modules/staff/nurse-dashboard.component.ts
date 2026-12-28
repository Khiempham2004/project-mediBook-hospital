import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NursingService, NurseTask } from '../../cors/services/nursing.service';
import { PrescriptionService } from '../../cors/services/prescription.service';
import { PrescriptionItem } from '../../models/prescription.model';

@Component({
  selector: 'app-nurse-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './nurse-dashboard.component.html',
  styleUrl: './staff-dashboard.css',
})
export class NurseDashboardComponent implements OnInit {
  private api = inject(NursingService);
  private prescriptionApi = inject(PrescriptionService);
  tasks: NurseTask[] = [];
  loading = false;
  saving = false;
  error = '';
  message = '';
  selected?: NurseTask;
  form = { bloodPressure: '', temperature: '', heartRate: '', weight: '', careNotes: '' };
  prescribing?: NurseTask;
  prescriptionItems: PrescriptionItem[] = [this.newPrescriptionItem()];
  patientNotes = '';
  private readonly cdr = inject(ChangeDetectorRef);
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading = true;
    this.cdr.detectChanges();
    this.api.getTasks().subscribe({
      next: (r) => {
        this.tasks = r.data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể tải danh sách phân công.';
        this.loading = false;
      },
    });
  }
  open(task: NurseTask) {
    this.selected = task;
    this.form = { bloodPressure: '', temperature: '', heartRate: '', weight: '', careNotes: '' };
  }
  save() {
    if (!this.selected) return;
    this.saving = true;
    this.error = '';
    const vitalSigns = {
      bloodPressure: this.form.bloodPressure,
      temperature: this.form.temperature,
      heartRate: this.form.heartRate,
      weight: this.form.weight,
    };
    this.api.addCare(this.selected._id, { vitalSigns, careNotes: this.form.careNotes }).subscribe({
      next: () => {
        this.message = 'Đã lưu thông tin chăm sóc.';
        this.saving = false;
        this.selected = undefined;
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể lưu thông tin chăm sóc.';
        this.saving = false;
      },
    });
  }
  newPrescriptionItem(): PrescriptionItem {
    return { name: '', strength: '', dosage: '', frequency: '', duration: '', instructions: '' };
  }
  openPrescription(task: NurseTask) {
    this.prescribing = task;
    this.prescriptionItems = [this.newPrescriptionItem()];
    this.patientNotes = '';
  }
  addPrescriptionItem() {
    if (this.prescriptionItems.length < 50) this.prescriptionItems.push(this.newPrescriptionItem());
  }
  savePrescription() {
    const recordId = this.prescribing?.medicalRecord?._id;
    if (
      !recordId ||
      this.prescriptionItems.some(
        (i) => !i.name.trim() || !i.dosage.trim() || !i.frequency.trim() || !i.duration.trim(),
      )
    ) {
      this.error = 'Nhập đủ tên thuốc, liều, tần suất và thời gian dùng.';
      return;
    }
    this.saving = true;
    this.error = '';
    this.prescriptionApi
      .createForNurse(recordId, this.prescriptionItems, this.patientNotes)
      .subscribe({
        next: () => {
          this.message = 'Đã lưu đơn thuốc và gắn với hồ sơ khám.';
          this.prescribing = undefined;
          this.saving = false;
        },
        error: (e) => {
          this.error = e?.error?.message || 'Không thể lưu đơn thuốc.';
          this.saving = false;
        },
      });
  }
}
