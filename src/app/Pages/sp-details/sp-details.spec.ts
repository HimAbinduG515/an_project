import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpDetails } from './sp-details';

describe('SpDetails', () => {
  let component: SpDetails;
  let fixture: ComponentFixture<SpDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(SpDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
