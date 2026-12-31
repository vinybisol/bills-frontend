import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BalanceCard, MonthlyBalanceCard } from './monthly-balance-card';

describe('MonthlyBalanceCard', () => {
  let component: MonthlyBalanceCard;
  let fixture: ComponentFixture<MonthlyBalanceCard>;

  const mockParameters: BalanceCard = {
    title: 'Saldo Mensal',
    billEffectiveAmount: 300,
    billMyShare: 200,
    incomeEffectiveAmount: 300,
    result: 0,
    myShareResult: 100
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonthlyBalanceCard],
    }).compileComponents();

    fixture = TestBed.createComponent(MonthlyBalanceCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('parameters', mockParameters);

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should receive the required input', () => {
    expect(component.parameters()).toEqual(mockParameters);
  });

  it('distinguishes positive, negative and zero balances', () => {
    const balances = () => fixture.nativeElement.querySelectorAll('.metric-card strong');
    let values = balances();
    expect(values[3].classList.contains('positive')).toBe(false);
    expect(values[3].classList.contains('negative')).toBe(false);
    expect(values[4].classList.contains('positive')).toBe(true);

    fixture.componentRef.setInput('parameters', { ...mockParameters, result: -1, myShareResult: 0 });
    fixture.detectChanges();

    values = balances();
    expect(values[3].classList.contains('negative')).toBe(true);
    expect(values[4].classList.contains('positive')).toBe(false);
    expect(values[4].classList.contains('negative')).toBe(false);
    expect(fixture.nativeElement.textContent).not.toContain('monthly-balance-card works!');
  });

  it('hides zero-valued expense and income lines', () => {
    fixture.componentRef.setInput('parameters', {
      ...mockParameters,
      billEffectiveAmount: 0,
      billMyShare: 0,
      incomeEffectiveAmount: 0,
    });
    fixture.detectChanges();

    const values = fixture.nativeElement.querySelectorAll('.metric-card strong');
    expect(values[0].hidden).toBe(true);
    expect(values[1].hidden).toBe(true);
    expect(values[2].hidden).toBe(true);
    expect(values[3].hidden).toBe(false);
  });
});
