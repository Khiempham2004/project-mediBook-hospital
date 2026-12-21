import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../cors/services/auth.service';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard-home.html',
  styleUrl: './dashboard-home.css',
})
export class DashboardHome {
  private auth = inject(AuthService);

  get quickLinks(): { title: string; description: string; url: string }[] {
    switch (this.auth.getCurrentUser()?.role) {
      case 'admin':
        return [
          { title: 'Quản lý lịch khám', description: 'Theo dõi và xử lý các lịch hẹn', url: '/admin/appointments' },
          { title: 'Quản lý bác sĩ', description: 'Tra cứu đội ngũ chuyên môn', url: '/admin/doctors' },
          { title: 'Hồ sơ y tế', description: 'Tra cứu hồ sơ khám chữa bệnh', url: '/admin/medical-records' },
          { title: 'Thanh toán', description: 'Theo dõi các giao dịch', url: '/admin/payments' },
        ];
      case 'doctor':
        return [
          { title: 'Lịch khám của tôi', description: 'Xem lịch hẹn bệnh nhân đã đặt', url: '/doctor/appointments' },
        ];
      default:
        return [
          { title: 'Đặt lịch khám', description: 'Chọn bác sĩ và thời gian phù hợp', url: '/patient/appointments' },
          { title: 'Thanh toán', description: 'Theo dõi lịch sử thanh toán', url: '/patient/payments' },
        ];
    }
  }

  get name(): string { return this.auth.getCurrentUser()?.name || 'bạn'; }
}
