import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './profile.html',
})
export class Profile {
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  ngOnInit() {
    this.auth.refreshProfile();
  }

  signOut() {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
