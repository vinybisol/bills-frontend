import { TestBed } from '@angular/core/testing';
import { BillHistoryChartComponent } from './bill-history-chart.component';
import { type BillHistoryItem } from '../../core/api/bill-history.service';

function buildItems(): BillHistoryItem[] {
  return [
    { year: 2026, month: 1, plannedAmount: 150, actualAmount: null, effective: 150, myShare: 75, paid: false, paidDate: null, variation: null },
    { year: 2026, month: 2, plannedAmount: 150, actualAmount: 152, effective: 152, myShare: 76, paid: true, paidDate: '2026-02-05', variation: { abs: 2, pct: 1.33 } },
  ];
}

describe('BillHistoryChartComponent', () => {
  function createComponent(items: BillHistoryItem[]) {
    TestBed.configureTestingModule({ imports: [BillHistoryChartComponent] });
    const fixture = TestBed.createComponent(BillHistoryChartComponent);
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('renders one bar group per item', () => {
    const { fixture } = createComponent(buildItems());
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.bar-group').length).toBe(2);
  });

  it('shows empty message when there are no items', () => {
    const { fixture } = createComponent([]);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Sem meses para exibir.');
  });
});
