import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Prescription, PrescriptionItem } from '../../models/prescription.model';
import { PrescriptionService } from '../../cors/services/prescription.service';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './prescriptions.component.html',
  styleUrl: './prescriptions.component.css',
})
export class PrescriptionsComponent implements OnInit {
  private api = inject(PrescriptionService);
  prescriptions: Prescription[] = [];
  items: PrescriptionItem[] = [this.newItem()];
  role = JSON.parse(localStorage.getItem('currentUser') || '{}').role || localStorage.getItem('userRole') || '';
  recordId = '';
  patientNotes = '';
  editingId = '';
  expanded = '';
  loading = true;
  saving = false;
  creating = false;
  error = '';
  message = '';
  private readonly cdr = inject(ChangeDetectorRef);
  get canPrescribe() {
    return this.role === 'doctor';
  }
  get isAdmin() {
    return this.role === 'admin';
  }
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading = true;
    this.cdr.detectChanges();
    this.api.list().subscribe({
      next: (r) => {
        this.prescriptions = r.data || [];
        this.loading = false;
        this.cdr.detectChanges(); 
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể tải đơn thuốc.';
        this.loading = false;
      },
    });
  }
  newItem(): PrescriptionItem {
    return { name: '', strength: '', dosage: '', frequency: '', duration: '', instructions: '' };
  }
  startCreate() {
    this.clearEditor();
    this.creating = true;
  }
  addItem() {
    if (this.items.length < 50) this.items.push(this.newItem());
  }
  removeItem(index: number) {
    if (this.items.length > 1) this.items.splice(index, 1);
  }
  edit(p: Prescription) {
    this.creating = true;
    this.editingId = p._id;
    this.recordId = p.medicalRecord?._id || '';
    this.patientNotes = p.patientNotes || '';
    this.items = p.items.map((item) => ({ ...item }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  save() {
    this.error = '';
    this.message = '';
    if (
      !this.items.length ||
      this.items.some(
        (i) =>
          !i.name.trim() ||
          !i.strength.trim() ||
          !i.dosage.trim() ||
          !i.frequency.trim() ||
          !i.duration.trim(),
      )
    ) {
      this.error = 'Vui lòng nhập đủ tên thuốc, hàm lượng, liều, số lần và thời gian sử dụng.';
      return;
    }
    if (!this.editingId && !this.recordId.trim()) {
      this.error = 'Vui lòng nhập mã hồ sơ y tế.';
      return;
    }
    this.saving = true;
    const request = this.editingId
      ? this.api.update(this.editingId, this.items, this.patientNotes)
      : this.api.create(this.recordId.trim(), this.items, this.patientNotes);
    request.subscribe({
      next: () => {
        this.saving = false;
        this.creating = false;
        this.message = 'Đã lưu đơn thuốc.';
        this.clearEditor();
        this.load();
      },
      error: (e) => {
        this.saving = false;
        this.error = e?.error?.message || 'Không thể lưu đơn thuốc.';
      },
    });
  }
  remove(id: string) {
    if (!window.confirm('Xóa đơn thuốc này?')) return;
    this.api.delete(id).subscribe({
      next: () => {
        this.message = 'Đã xóa đơn thuốc.';
        this.load();
      },
      error: (e) => (this.error = e?.error?.message || 'Không thể xóa đơn thuốc.'),
    });
  }
  toggle(id: string) {
    this.expanded = this.expanded === id ? '' : id;
  }
  cancel() {
    this.creating = false;
    this.clearEditor();
  }
  clearEditor() {
    this.editingId = '';
    this.recordId = '';
    this.patientNotes = '';
    this.items = [this.newItem()];
  }
  date(value?: string) {
    if (!value) return '—';
    const [y, m, d] = value.slice(0, 10).split('-');
    return `${d}/${m}/${y}`;
  }
}
