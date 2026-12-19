import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonClub } from './mon-club';

describe('MonClub', () => {
  let component: MonClub;
  let fixture: ComponentFixture<MonClub>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonClub]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MonClub);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
