import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PolicyService } from './services/policy.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (isLoginPage()) {
      <router-outlet />
    } @else {
    <div class="app-shell">
      <aside class="sidebar">
        <a routerLink="/" class="brand" aria-label="Policy Desk home">
          <span class="brand-mark">PD</span>
          <span>Policy Desk</span>
        </a>
        <nav aria-label="Primary navigation">
          <span class="nav-label">Workspace</span>
          <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">
            <span class="nav-icon">◫</span> Overview
          </a>
          <a routerLink="/policies" routerLinkActive="on">
            <span class="nav-icon">▤</span> Policies
          </a>
          <a routerLink="/policies/new" routerLinkActive="on">
            <span class="nav-icon">＋</span> New policy
          </a>
        </nav>
        <div class="account">
          <span class="avatar">ST</span>
          <div><strong>Sujeesh Thaivalappil</strong><span>Insurance operations</span></div>
          <button type="button" class="logout" (click)="logout()" aria-label="Sign out" title="Sign out">↪</button>
        </div>
      </aside>
      <main>
        <router-outlet />
        <footer class="copyright">© 2026 Sujeesh Thaivalappil</footer>
      </main>
    </div>
    }
  `,
  styles: `
    .app-shell { min-height:100vh; display:grid; grid-template-columns:230px minmax(0,1fr); }
    .sidebar { position:sticky; top:0; height:100vh; display:flex; flex-direction:column; padding:1.25rem 1rem;
               background:#fff; border-right:1px solid var(--line); }
    .brand { display:flex; align-items:center; gap:.65rem; padding:.25rem .35rem .25rem; color:var(--ink); text-decoration:none;
             font-size:1.05rem; font-weight:750; }
    .brand-mark { width:34px; height:34px; display:grid; place-items:center; border-radius:9px;
                  background:var(--ink); color:#fff; font-size:.78rem; letter-spacing:.03em; }
    nav { display:grid; gap:.25rem; margin-top:2.25rem; }
    .nav-label { padding:0 .75rem .45rem; color:#98a2b3; font-size:.68rem; font-weight:800; text-transform:uppercase; letter-spacing:.08em; }
    nav a { display:flex; align-items:center; gap:.7rem; min-height:42px; padding:.55rem .75rem; border-radius:8px;
            color:#667085; text-decoration:none; font-size:.88rem; font-weight:650; }
    nav a.on { color:#175cd3; background:#eff4ff; }
    nav a:hover { color:var(--ink); background:#f7f8fa; }
    .nav-icon { width:20px; text-align:center; font-size:1rem; }
    .account { margin-top:auto; display:flex; align-items:center; gap:.65rem; padding:.85rem .35rem 0; border-top:1px solid var(--line); }
    .avatar { width:34px; height:34px; display:grid; place-items:center; flex:none; border-radius:50%; background:#eef2f6; font-size:.72rem; font-weight:800; }
    .account div { min-width:0; display:grid; }
    .account strong { font-size:.78rem; } .account div span { color:var(--muted); font-size:.68rem; }
    .logout { margin-left:auto; width:30px; height:30px; border:0; border-radius:7px; background:transparent; color:#98a2b3; cursor:pointer; }
    .logout:hover { background:#f2f4f7; color:var(--ink); }
    main { width:100%; max-width:1280px; margin:0 auto; padding:2.25rem clamp(1.25rem,3vw,2.75rem) 4rem; }
    .copyright { margin-top:2.5rem; padding-top:1rem; border-top:1px solid var(--line); color:#98a2b3; text-align:center; font-size:.72rem; }
    @media (max-width: 760px) {
      .app-shell { display:block; }
      .sidebar { position:relative; height:auto; padding:.75rem 1rem; border-right:0; border-bottom:1px solid var(--line); }
      .brand { width:max-content; }
      nav { display:flex; margin:.65rem 0 0; gap:.35rem; overflow-x:auto; }
      .nav-label, .account { display:none; }
      nav a { white-space:nowrap; min-height:38px; }
      main { padding:1.25rem 1rem 3rem; }
    }
  `,
})
export class AppComponent {
  private router = inject(Router);
  private auth = inject(AuthService);

  constructor() {
    // Load seed data once for the whole app.
    inject(PolicyService).load().subscribe();
  }

  isLoginPage(): boolean {
    return this.router.url.startsWith('/login');
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
