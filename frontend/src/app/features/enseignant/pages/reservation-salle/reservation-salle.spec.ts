import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ReservationSalle } from './reservation-salle';

describe('ReservationSalle', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationSalle],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(ReservationSalle);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
