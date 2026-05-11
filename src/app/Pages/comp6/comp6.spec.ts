import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Comp6 } from './comp6';

describe('Comp6', () => {
  let component: Comp6;
  let fixture: ComponentFixture<Comp6>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Comp6],
    }).compileComponents();

    fixture = TestBed.createComponent(Comp6);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
