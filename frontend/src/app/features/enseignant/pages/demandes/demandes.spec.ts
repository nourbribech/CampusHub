import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Demandes } from './demandes';

describe('Demandes', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [Demandes],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(Demandes);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
