import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Group validator: 'password' and 'confirm' controls must be equal. */
export function matchPassword(group: AbstractControl): ValidationErrors | null {
  const p = group.get('password')?.value;
  const c = group.get('confirm')?.value;
  return p && c && p !== c ? { mismatch: true } : null;
}
