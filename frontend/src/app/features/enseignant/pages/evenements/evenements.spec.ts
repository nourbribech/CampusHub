import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Evenements } from './evenements';

describe('Evenements', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [Evenements],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(Evenements);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
