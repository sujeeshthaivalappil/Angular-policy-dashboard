import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <main class="login-page">
      <section class="login-aside" aria-label="Policy Desk introduction">
        <div class="brand">
          <span class="brand-mark">PD</span>
          <span>Policy Desk</span>
        </div>

        <div class="aside-copy">
          <p class="eyebrow">Policy operations</p>
          <h1>Protect what<br />matters most.</h1>
          <p>Manage policies, monitor renewals, and keep every client detail in one secure place.</p>
        </div>

        <div class="aside-footer">
          <span class="status-dot"></span>
          <span>All systems operational</span>
        </div>
      </section>

      <section class="login-panel" aria-labelledby="login-title">
        <form class="login-form" (ngSubmit)="submit()" #loginForm="ngForm">
          <div class="mobile-brand">
            <span class="brand-mark">PD</span>
            <span>Policy Desk</span>
          </div>

          <div class="form-heading">
            <p class="eyebrow">Welcome back</p>
            <h2 id="login-title">Sign in to your account</h2>
          </div>

          @if (error()) {
            <div class="error" role="alert">{{ error() }}</div>
          }

          <label>
            <span>Email address</span>
            <input
              type="email"
              name="email"
              [(ngModel)]="email"
              placeholder="name@company.com"
              autocomplete="email"
              required
            />
          </label>

          <label>
            <span class="password-label">
              <span>Password</span>
              <a href="#" (click)="$event.preventDefault()">Forgot password?</a>
            </span>
            <div class="password-wrap">
              <input
                [type]="showPassword() ? 'text' : 'password'"
                name="password"
                [(ngModel)]="password"
                placeholder="Enter your password"
                autocomplete="current-password"
                required
              />
              <button type="button" class="password-toggle" (click)="showPassword.set(!showPassword())"
                [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'">
                {{ showPassword() ? 'Hide' : 'Show' }}
              </button>
            </div>
          </label>

          <label class="remember">
            <input type="checkbox" name="remember" [(ngModel)]="remember" />
            <span>Remember me for 30 days</span>
          </label>

          <button class="submit" type="submit" [disabled]="loginForm.invalid || submitting()">
            {{ submitting() ? 'Signing in...' : 'Sign in' }}
            @if (!submitting()) { <span aria-hidden="true">→</span> }
          </button>
        </form>

        <p class="support">Need help? <a href="mailto:support@policydesk.com">Contact support</a></p>
        <footer class="copyright">© 2026 Sujeesh Thaivalappil</footer>
      </section>
    </main>
  `,
  styles: `
    :host { display:block; }
    .login-page { min-height:100vh; display:grid; grid-template-columns:minmax(320px,43%) 1fr; background:#fff; }
    .login-aside { position:relative; display:flex; flex-direction:column; min-height:100vh; padding:2rem clamp(2rem,5vw,4.5rem);
                   color:#fff; background:linear-gradient(145deg,#17283b 0%,#203a52 58%,#31566a 100%); overflow:hidden; }
    .login-aside::before { content:''; position:absolute; width:440px; height:440px; right:-260px; bottom:-190px;
                           border:1px solid rgba(255,255,255,.12); border-radius:50%; box-shadow:0 0 0 55px rgba(255,255,255,.025),0 0 0 110px rgba(255,255,255,.018); }
    .brand, .mobile-brand { display:flex; align-items:center; gap:.65rem; font-weight:750; }
    .brand-mark { width:38px; height:38px; display:grid; place-items:center; border-radius:10px; background:#fff; color:#17283b; font-size:.75rem; letter-spacing:.03em; }
    .aside-copy { margin:auto 0; max-width:440px; }
    .eyebrow { margin:0 0 .6rem; color:#98a2b3; font-size:.68rem; font-weight:800; text-transform:uppercase; letter-spacing:.11em; }
    .aside-copy .eyebrow { color:#9dc2d1; }
    .aside-copy h1 { margin:0 0 1.25rem; font-family:var(--serif); font-size:clamp(2.7rem,5vw,4.8rem); line-height:.98; letter-spacing:-.04em; font-weight:600; }
    .aside-copy p:last-child { max-width:390px; margin:0; color:#cbd7df; font-size:1rem; line-height:1.75; }
    .aside-footer { display:flex; align-items:center; gap:.55rem; color:#cbd7df; font-size:.75rem; }
    .status-dot { width:7px; height:7px; border-radius:50%; background:#4ade80; box-shadow:0 0 0 4px rgba(74,222,128,.1); }
    .login-panel { position:relative; display:grid; place-items:center; min-height:100vh; padding:3rem clamp(1.5rem,7vw,7rem); }
    .login-form { width:min(100%,410px); display:grid; gap:1.15rem; }
    .mobile-brand { display:none; color:var(--ink); margin-bottom:1.25rem; }
    .mobile-brand .brand-mark { background:var(--ink); color:#fff; }
    .form-heading { margin-bottom:.35rem; }
    .form-heading h2 { margin:0; font-family:var(--serif); font-size:2rem; font-weight:600; letter-spacing:-.02em; }
    label { display:grid; gap:.45rem; color:#344054; font-size:.78rem; font-weight:700; }
    input[type='email'], input[type='password'], input[type='text'] { width:100%; height:48px; border:1px solid #d0d5dd; border-radius:8px;
      background:#fff; padding:0 .9rem; color:var(--ink); font:inherit; box-shadow:0 1px 2px rgba(16,24,40,.03); }
    input::placeholder { color:#98a2b3; }
    input:focus { border-color:#2463eb; outline:3px solid #dbeafe; outline-offset:0; }
    .password-label { display:flex; justify-content:space-between; align-items:center; }
    .password-label a, .support a { color:#175cd3; text-decoration:none; font-weight:700; }
    .password-wrap { position:relative; }
    .password-wrap input { padding-right:4.25rem; }
    .password-toggle { position:absolute; right:.55rem; top:50%; transform:translateY(-50%); border:0; background:transparent;
      color:#667085; font:inherit; font-size:.72rem; font-weight:750; cursor:pointer; padding:.4rem; }
    .remember { display:flex; grid-auto-flow:column; justify-content:start; align-items:center; gap:.55rem; font-size:.75rem; font-weight:550; }
    .remember input { width:15px; height:15px; accent-color:#2463eb; }
    .submit { height:48px; display:flex; align-items:center; justify-content:center; gap:.7rem; margin-top:.15rem; border:0; border-radius:8px;
      background:#2463eb; color:#fff; font:inherit; font-size:.85rem; font-weight:750; cursor:pointer; box-shadow:0 1px 2px rgba(16,24,40,.08); }
    .submit:hover:not(:disabled) { background:#1d4ed8; }
    .submit:disabled { opacity:.55; cursor:not-allowed; }
    .submit span { font-size:1.05rem; }
    .error { border:1px solid #fda29b; border-radius:8px; background:#fef3f2; color:#b42318; padding:.7rem .85rem; font-size:.78rem; }
    .support { position:absolute; bottom:1.5rem; margin:0; color:#98a2b3; font-size:.72rem; }
    .copyright { position:absolute; bottom:1.5rem; right:1.5rem; margin:0; color:#98a2b3; font-size:.68rem; }
    @media (max-width: 760px) {
      .login-page { display:block; background:linear-gradient(180deg,#fff 0%,#fff 92%,#f7f8fa 100%); }
      .login-aside { display:none; }
      .login-panel { min-height:100vh; align-content:start; padding:2rem 1.25rem 5rem; }
      .login-form { width:100%; padding-top:.5rem; }
      .mobile-brand { display:flex; }
      .form-heading h2 { font-size:1.75rem; }
      .support { bottom:1.25rem; }
    }
  `,
})
export class LoginComponent {
  private router = inject(Router);
  private auth = inject(AuthService);

  email = '';
  password = '';
  remember = false;
  showPassword = signal(false);
  submitting = signal(false);
  error = signal('');

  submit(): void {
    this.error.set('');
    if (!this.email.trim() || !this.password) {
      this.error.set('Enter your email address and password.');
      return;
    }
    this.submitting.set(true);
    window.setTimeout(() => {
      this.auth.login();
      this.submitting.set(false);
      void this.router.navigateByUrl('/');
    }, 450);
  }
}
