import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MesReservations } from './mes-reservations';

describe('MesReservations', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [MesReservations],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(MesReservations);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
