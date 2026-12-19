import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, UrlTree } from '@angular/router';

import { RoleGuard } from './role-guard';
import { AdminGuard } from './admin-guard';
import { AuthGuard } from './auth-guard';

function loginAs(roles: string[] | null) {
  localStorage.clear();
  if (roles) {
    localStorage.setItem('campushub_user', JSON.stringify({ id: 1, nom: 'N', prenom: 'P', email: 'e', roles }));
    localStorage.setItem('campushub_token', 't');
  }
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
}

const route = (roles: string[]) => ({ data: { roles } }) as unknown as ActivatedRouteSnapshot;
const url = (r: boolean | UrlTree) => r instanceof UrlTree ? TestBed.inject(Router).serializeUrl(r) : r;

describe('RoleGuard / AdminGuard / AuthGuard', () => {
  it('lets a teacher into the teacher area', () => {
    loginAs(['ENSEIGNANT']);
    expect(TestBed.inject(RoleGuard).canActivate(route(['ENSEIGNANT']))).toBe(true);
  });

  it('sends a student who opens /enseignant back to the student dashboard', () => {
    loginAs(['ETUDIANT']);
    expect(url(TestBed.inject(RoleGuard).canActivate(route(['ENSEIGNANT'])))).toBe('/etudiant/dashboard');
  });

  it('sends anonymous users to the login page', () => {
    loginAs(null);
    expect(url(TestBed.inject(RoleGuard).canActivate(route(['ETUDIANT'])))).toBe('/auth/login');
    expect(TestBed.inject(AuthGuard).canActivate()).toBe(false);
  });

  it('only admins pass the admin guard', () => {
    loginAs(['ENSEIGNANT']);
    expect(url(TestBed.inject(AdminGuard).canActivate())).toBe('/enseignant/dashboard');
    TestBed.resetTestingModule();
    loginAs(['ADMIN']);
    expect(TestBed.inject(AdminGuard).canActivate()).toBe(true);
  });
});
