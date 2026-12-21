import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../cors/services/auth.service';

@Component({
  selector: 'app-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.css',
  standalone : true
})
export class AppLayout {
  private auth = inject(AuthService);

  get user() {
    return this.auth.getCurrentUser();
  }

  get dashboardUrl() {
    return this.auth.getDashboardUrl();
  }

  logout() {
    this.auth.logout();
  }
}
