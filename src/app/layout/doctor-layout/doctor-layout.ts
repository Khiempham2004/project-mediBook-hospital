import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../cors/services/auth.service';

@Component({
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-doctor-layout',
  styleUrl: './doctor-layout.css',
  templateUrl: './doctor-layout.html',
})
export class DoctorLayout {
  private auth = inject(AuthService);

  get user() {
    return this.auth.getCurrentUser();
  }

  logout(): void {
    this.auth.logout();
  }
}
