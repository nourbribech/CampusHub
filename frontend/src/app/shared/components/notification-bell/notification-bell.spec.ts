import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { NotificationBell } from './notification-bell';

describe('NotificationBell', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationBell],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(NotificationBell);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
