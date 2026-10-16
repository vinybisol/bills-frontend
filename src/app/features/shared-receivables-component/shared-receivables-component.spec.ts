import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedReceivablesComponent } from './shared-receivables-component';

describe('SharedReceivablesComponent', () => {
  let component: SharedReceivablesComponent;
  let fixture: ComponentFixture<SharedReceivablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedReceivablesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedReceivablesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
