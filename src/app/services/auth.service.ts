import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sessionKey = 'policy-desk-auth';

  isAuthenticated(): boolean {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(this.sessionKey) === 'true';
  }

  login(): void {
    sessionStorage.setItem(this.sessionKey, 'true');
  }

  logout(): void {
    sessionStorage.removeItem(this.sessionKey);
  }
}
