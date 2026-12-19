import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Reservations } from './reservations';

describe('Reservations', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [Reservations],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(Reservations);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
