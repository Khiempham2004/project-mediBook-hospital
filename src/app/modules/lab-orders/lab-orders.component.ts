import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppointmentItem, AppointmentService } from '../../cors/services/appointment.service';
import { LabOrderService } from '../../cors/services/lab-order.service';
import { LabOrder, LabOrderStatus } from '../../models/lab-order.model';

@Component({
  selector: 'app-lab-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lab-orders.component.html',
  styleUrl: './lab-orders.component.css',
})
export class LabOrdersComponent implements OnInit {
  private api = inject(LabOrderService);
  private appointmentsApi = inject(AppointmentService);
  role = JSON.parse(localStorage.getItem('currentUser') || '{}').role || localStorage.getItem('userRole') || '';
  orders: LabOrder[] = [];
  appointments: AppointmentItem[] = [];
  loading = true;
  saving = false;
  creating = false;
  editing?: LabOrder;
  error = '';
  message = '';
  form = {
    appointmentId: '',
    medicalRecordId: '',
    testType: '',
    requestNotes: '',
    result: '',
    attachmentUrl: '',
    performedAt: '',
    status: 'Pending' as LabOrderStatus,
  };
  readonly statuses: LabOrderStatus[] = ['Pending', 'InProgress', 'Completed', 'Cancelled'];
  private readonly cdr = inject(ChangeDetectorRef);
  get isDoctor() {
    return this.role === 'doctor';
  }
  get isAdmin() {
    return this.role === 'admin';
  }
  get isPatient() {
    return this.role === 'patient';
  }

  ngOnInit() {
    this.load();
    if (this.isDoctor)
      this.appointmentsApi.getAppointments(1, 100).subscribe({
        next: (r) =>
          (this.appointments = (r.data || []).filter((a) =>
            ['checked_in', 'completed'].includes(a.status),
          )),
      });
  }
  load() {
    this.loading = true;
    this.error = '';
    this.cdr.detectChanges();
    this.api.list().subscribe({
      next: (r) => {
        this.orders = r.data || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể tải danh sách xét nghiệm.';
        this.loading = false;
      },
    });
  }
  startCreate() {
    this.editing = undefined;
    this.form = {
      appointmentId: '',
      medicalRecordId: '',
      testType: '',
      requestNotes: '',
      result: '',
      attachmentUrl: '',
      performedAt: '',
      status: 'Pending',
    };
    this.creating = true;
  }
  startResult(order: LabOrder) {
    this.editing = order;
    this.form = {
      appointmentId: order.appointment?._id || '',
      medicalRecordId: order.medicalRecord?._id || '',
      testType: order.testType,
      requestNotes: order.requestNotes,
      result: order.result || '',
      attachmentUrl: order.attachmentUrl || '',
      performedAt: order.performedAt ? order.performedAt.slice(0, 10) : '',
      status: order.status === 'Pending' ? 'InProgress' : order.status,
    };
    this.creating = true;
  }
  close() {
    this.creating = false;
    this.editing = undefined;
  }
  save() {
    this.error = '';
    this.saving = true;
    const isEditing = !!this.editing;
    const request = this.editing
      ? this.api.updateResult(this.editing._id, {
          result: this.form.result,
          attachmentUrl: this.form.attachmentUrl,
          performedAt: this.form.performedAt,
          status: this.form.status,
        })
      : this.api.create({
          appointmentId: this.form.appointmentId,
          medicalRecordId: this.form.medicalRecordId || undefined,
          testType: this.form.testType,
          requestNotes: this.form.requestNotes,
        });
    request.subscribe({
      next: () => {
        this.saving = false;
        this.close();
        this.message = isEditing
          ? 'Đã cập nhật kết quả xét nghiệm.'
          : 'Đã tạo chỉ định xét nghiệm.';
        this.load();
      },
      error: (e) => {
        this.error = e?.error?.message || 'Không thể lưu xét nghiệm.';
        this.saving = false;
      },
    });
  }
  changeStatus(order: LabOrder, status: LabOrderStatus) {
    this.api.updateStatus(order._id, status).subscribe({
      next: () => {
        this.message = 'Đã cập nhật trạng thái xét nghiệm.';
        this.load();
      },
      error: (e) => (this.error = e?.error?.message || 'Không thể cập nhật trạng thái.'),
    });
  }
  label(status: LabOrderStatus) {
    return {
      Pending: 'Chờ thực hiện',
      InProgress: 'Đang thực hiện',
      Completed: 'Hoàn tất',
      Cancelled: 'Đã hủy',
    }[status];
  }
}
