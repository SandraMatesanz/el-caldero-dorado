import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminReservaSalonComponent } from './admin-reserva-salon.component';

describe('AdminReservaSalonComponent', () => {
  let component: AdminReservaSalonComponent;
  let fixture: ComponentFixture<AdminReservaSalonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminReservaSalonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminReservaSalonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
