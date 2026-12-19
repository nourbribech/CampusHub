import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const respond = (roles: string[]) => ({
    token: 'jwt', refreshToken: '', user: { id: 1, nom: 'N', prenom: 'P', email: 'e@x.tn', roles }
  });

  it('stores the session on login and picks the home page by role', () => {
    auth.login({ email: 'e@x.tn', password: 'password' }).subscribe();
    http.expectOne('/api/v1/auth/login').flush(respond(['ENSEIGNANT']));
    expect(auth.isLoggedIn).toBe(true);
    expect(auth.getToken()).toBe('jwt');
    expect(auth.homeUrl()).toBe('/enseignant/dashboard');
  });

  it('sends students and club leaders to the student area, admins to /admin', () => {
    auth.login({ email: 'e', password: 'p' }).subscribe();
    http.expectOne('/api/v1/auth/login').flush(respond(['ETUDIANT', 'RESPONSABLE_CLUB']));
    expect(auth.homeUrl()).toBe('/etudiant/dashboard');

    auth.login({ email: 'e', password: 'p' }).subscribe();
    http.expectOne('/api/v1/auth/login').flush(respond(['ADMIN']));
    expect(auth.isAdmin).toBe(true);
    expect(auth.homeUrl()).toBe('/admin/dashboard');
  });

  it('register posts to /register and logs the user in', () => {
    auth.register({ nom: 'N', prenom: 'P', email: 'e@x.tn', password: 'password1' }).subscribe();
    const req = http.expectOne('/api/v1/auth/register');
    expect(req.request.method).toBe('POST');
    req.flush(respond(['ETUDIANT']));
    expect(auth.currentUser?.roles).toEqual(['ETUDIANT']);
  });
});
