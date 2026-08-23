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
  })
});
