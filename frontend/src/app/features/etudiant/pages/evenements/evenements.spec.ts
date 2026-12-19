import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { EvenementsComponent } from './evenements';
import { EtudiantModule } from '../../etudiant-module';

describe('EvenementsComponent', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [EtudiantModule],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(EvenementsComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
