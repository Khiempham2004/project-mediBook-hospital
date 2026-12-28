import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StaffService } from '../../../cors/services/staff.service';
import { StaffUser } from '../../../models/staff.model';

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './staff-management.component.html',
  styleUrl: './staff-management.component.css',
})
export class StaffManagementComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private api = inject(StaffService);
  staff: StaffUser[] = [];
  creating = false;
  error = '';
  message = '';
  form: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'nurse' | 'receptionist';
  } = { name: '', email: '', phone: '', password: '', role: 'receptionist' };

  ngOnInit() {
    this.load();
  }

  load() {
    this.cdr.detectChanges();
    this.api.list().subscribe({
      next: (response) => {
        this.staff = response.data || [],
        this.cdr.detectChanges();
      },
      error: (error) => (this.error = error?.error?.message || 'Không thể tải nhân sự.'),
    });
  }

  create() {
    this.error = '';
    this.api.create(this.form).subscribe({
      next: () => {
        this.message = 'Đã tạo tài khoản nhân sự.';
        this.creating = false;
        this.form = { name: '', email: '', phone: '', password: '', role: 'receptionist' };
        this.load();
      },
      error: (error) => (this.error = error?.error?.message || 'Không thể tạo tài khoản.'),
    });
  }
}
