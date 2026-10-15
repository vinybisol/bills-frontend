import { TestBed } from '@angular/core/testing';
import { CategoryBarChartComponent } from './category-bar-chart.component';
import { type DashboardMonthCategory } from '../../core/api/dashboard.service';

describe('CategoryBarChartComponent', () => {
  function createComponent(categories: DashboardMonthCategory[]) {
    TestBed.configureTestingModule({ imports: [CategoryBarChartComponent] });
    const fixture = TestBed.createComponent(CategoryBarChartComponent);
    fixture.componentRef.setInput('categories', categories);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  }

  it('renders one bar group per category', () => {
    const { fixture } = createComponent([
      { categoryId: '1', category: 'Moradia', plannedMyShare: 500, actualMyShare: 480, diff: -20 },
      { categoryId: '2', category: 'Lazer', plannedMyShare: 200, actualMyShare: 260, diff: 60 },
    ]);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('.bar-group').length).toBe(2);
  });

  it('scales bar heights relative to the max value', () => {
    const { component } = createComponent([
      { categoryId: '1', category: 'Moradia', plannedMyShare: 1000, actualMyShare: 500, diff: -500 },
    ]);
    expect(component.bars()[0].plannedHeight).toBe(100);
    expect(component.bars()[0].actualHeight).toBe(50);
  });

  it('shows empty message when there are no categories', () => {
    const { fixture } = createComponent([]);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Sem categorias para exibir.');
  });
});
