import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MedicalRecordLayout } from './medical-record-layout';

describe('MedicalRecordLayout', () => {
  let component: MedicalRecordLayout;
  let fixture: ComponentFixture<MedicalRecordLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicalRecordLayout],
    }).compileComponents();

    fixture = TestBed.createComponent(MedicalRecordLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
