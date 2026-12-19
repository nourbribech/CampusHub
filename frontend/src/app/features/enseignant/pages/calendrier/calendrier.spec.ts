import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Calendrier } from './calendrier';

describe('Calendrier', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [Calendrier],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(Calendrier);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
