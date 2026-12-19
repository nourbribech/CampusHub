import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SoumettreEvenement } from './soumettre-evenement';

describe('SoumettreEvenement', () => {
  let component: SoumettreEvenement;
  let fixture: ComponentFixture<SoumettreEvenement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SoumettreEvenement]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SoumettreEvenement);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
