import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmpresaSeletor } from './empresa-seletor';

describe('EmpresaSeletor', () => {
  let component: EmpresaSeletor;
  let fixture: ComponentFixture<EmpresaSeletor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmpresaSeletor],
    }).compileComponents();

    fixture = TestBed.createComponent(EmpresaSeletor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
