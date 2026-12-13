import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { take } from 'rxjs';
import { POLICY_STATUSES, POLICY_TYPES } from '../../models/policy';
import { PolicyStore } from '../../services/policy.store';

/** End date must fall after the start date. */
export function dateOrder(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  return start && end && end <= start ? { dateOrder: true } : null;
}

/** Cover amount must be at least the premium. */
export function coverAtLeastPremium(group: AbstractControl): ValidationErrors | null {
  const premium = Number(group.get('premium')?.value);
  const cover = Number(group.get('sumInsured')?.value);
  return premium && cover && cover < premium ? { coverLow: true } : null;
}

/** A manually renewed policy must have a renewal date after today. */
export function renewedDateInFuture(group: AbstractControl, today = new Date()): ValidationErrors | null {
  const status = group.get('status')?.value;
  const renewalDate = group.get('endDate')?.value;
  const todayValue = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return status === 'Renewed' && renewalDate && renewalDate <= todayValue
    ? { renewedDateFuture: true }
    : null;
}

@Component({
  selector: 'app-policy-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <header class="page-header">
      <div><p class="eyebrow">Policy management</p><h1>{{ editing ? 'Edit policy' : 'New policy' }}</h1></div>
    </header>
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <section class="panel form-section">
        <div class="section-heading"><div><p class="eyebrow">Policy details</p><h2>Primary information</h2></div></div>
        <div class="form-grid">
          <label>Policy number
            <input formControlName="policyNumber" placeholder="POL-10025" />
            @if (show('policyNumber')) { <small class="err">Use the format POL- followed by 5 digits.</small> }
          </label>
          <label>Policy holder
            <input formControlName="holderName" placeholder="Full name" />
            @if (show('holderName')) { <small class="err">Enter the holder's full name (at least 3 characters).</small> }
          </label>
          <label>Policy type
            <select formControlName="type">@for (t of types; track t) { <option>{{ t }}</option> }</select>
          </label>
          <label>Status
            <select formControlName="status">@for (s of statuses; track s) { <option>{{ s }}</option> }</select>
          </label>
        </div>
      </section>

      <section class="panel form-section">
        <div class="section-heading"><div><p class="eyebrow">Coverage</p><h2>Financial terms</h2></div></div>
        <div class="form-grid">
          <label>Annual premium (₹)
            <input type="number" formControlName="premium" />
            @if (show('premium')) { <small class="err">Enter a premium greater than 0.</small> }
          </label>
          <label>Sum insured (₹)
            <input type="number" formControlName="sumInsured" />
            @if (show('sumInsured')) { <small class="err">Enter the cover amount.</small> }
          </label>
        </div>
        @if (form.errors?.['coverLow'] && form.get('sumInsured')?.touched) { <small class="err form-error">Sum insured must be at least the premium.</small> }
      </section>

      <section class="panel form-section">
        <div class="section-heading"><div><p class="eyebrow">Validity</p><h2>Policy period</h2></div></div>
        <div class="form-grid">
          <label>Start date
            <input type="date" formControlName="startDate" />
            @if (show('startDate')) { <small class="err">Choose a start date.</small> }
          </label>
          <label>Renewal date
            <input type="date" formControlName="endDate" />
            @if (show('endDate')) { <small class="err">Choose a renewal date.</small> }
          </label>
        </div>
        @if (form.errors?.['dateOrder']) { <small class="err form-error">End date must be after the start date.</small> }
        @if (form.errors?.['renewedDateFuture']) { <small class="err form-error">A renewed policy needs a renewal date in the future.</small> }
      </section>

      <div class="form-actions">
        <a class="btn" routerLink="/policies">Cancel</a>
        <button class="btn primary" type="submit">{{ editing ? 'Save changes' : 'Create policy' }}</button>
      </div>
    </form>
  `,
  styles: `
    .page-header { margin-bottom:1.25rem; }.eyebrow { margin:0 0 .25rem; color:#98a2b3; font-size:.68rem; font-weight:800; text-transform:uppercase; letter-spacing:.08em; }
    form { max-width:820px; display:grid; gap:.75rem; }
    .form-section { padding:1.1rem 1.25rem 1.25rem; }
    .section-heading { padding-bottom:.85rem; }.section-heading h2 { margin:0; }
    .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:.85rem 1rem; }
    label { display:grid; gap:.35rem; font-weight:700; font-size:.78rem; color:#344054; }
    input, select { width:100%; font:inherit; padding:.65rem .7rem; border:1px solid #d0d5dd; border-radius:7px; background:#fff; color:var(--ink); }
    input:focus, select:focus { border-color:#84adff; }
    input.ng-invalid.ng-touched { border-color:var(--danger); }
    .err { color:var(--danger); font-weight:600; font-size:.72rem; }.form-error { display:block; margin-top:.7rem; }
    .form-actions { display:flex; justify-content:flex-end; gap:.65rem; padding-top:.35rem; }
    @media (max-width:560px) { .form-grid { grid-template-columns:1fr; }.form-actions { position:sticky; bottom:0; background:var(--bg); padding:.75rem 0; }.form-actions .btn { flex:1; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PolicyFormComponent {
  private fb = inject(FormBuilder);
  private store = inject(PolicyStore);
  private router = inject(Router);

  /** Bound from the :id route param (withComponentInputBinding). */
  id = input<string>();
  readonly types = POLICY_TYPES;
  readonly statuses = POLICY_STATUSES;

  form = this.fb.nonNullable.group(
    {
      policyNumber: ['', [Validators.required, Validators.pattern(/^POL-\d{5}$/)]],
      holderName: ['', [Validators.required, Validators.minLength(3)]],
      type: [POLICY_TYPES[0], Validators.required],
      status: [POLICY_STATUSES[0], Validators.required],
      premium: [0, [Validators.required, Validators.min(1)]],
      sumInsured: [0, [Validators.required, Validators.min(1)]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
    },
    { validators: [dateOrder, coverAtLeastPremium, renewedDateInFuture] },
  );

  get editing() { return !!this.id(); }

  ngOnInit() {
    if (!this.id()) return;
    // load() makes deep links (/policies/3/edit) work on a fresh page load.
    this.store.load().pipe(take(1)).subscribe(() => {
      const existing = this.store.getById(Number(this.id()));
      if (existing) {
        const { id, ...rest } = existing;
        this.form.setValue(rest);
      }
    });
  }

  show(name: string) {
    const c = this.form.get(name);
    return !!c && c.invalid && (c.touched || c.dirty);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    if (this.editing) this.store.updatePolicy(Number(this.id()), value);
    else this.store.addPolicy(value);
    this.router.navigate(['/policies']);
  }
}
