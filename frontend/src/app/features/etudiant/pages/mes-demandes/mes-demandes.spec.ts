import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MesDemandesComponent } from './mes-demandes';
import { EtudiantModule } from '../../etudiant-module';

describe('MesDemandesComponent', () => {
  it('should create and render', async () => {
    await TestBed.configureTestingModule({
      imports: [EtudiantModule],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    const fixture = TestBed.createComponent(MesDemandesComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
