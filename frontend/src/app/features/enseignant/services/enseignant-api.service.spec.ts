import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { EnseignantApiService } from './enseignant-api.service';

describe('EnseignantApiService', () => {
  it('should be created', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    expect(TestBed.inject(EnseignantApiService)).toBeTruthy();
  });
});
