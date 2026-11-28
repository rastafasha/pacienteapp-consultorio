import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaTeleconsultaComponent } from './sala-teleconsulta.component';

describe('SalaTeleconsultaComponent', () => {
  let component: SalaTeleconsultaComponent;
  let fixture: ComponentFixture<SalaTeleconsultaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalaTeleconsultaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalaTeleconsultaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
