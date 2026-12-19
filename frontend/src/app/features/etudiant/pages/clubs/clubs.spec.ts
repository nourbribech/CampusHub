import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ClubsComponent } from './clubs';
import { EtudiantModule } from '../../etudiant-module';

describe('ClubsComponent', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [EtudiantModule],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(ClubsComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
