import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TabBarComponent } from './tab-bar.component';

@Component({ template: '' })
class DummyComponent {}

describe('TabBarComponent', () => {
  async function setup(initialUrl: string) {
    TestBed.configureTestingModule({
      imports: [TabBarComponent],
      providers: [
        provideRouter([
          { path: 'dashboard', component: DummyComponent },
          { path: 'dashboard/year', component: DummyComponent },
          { path: 'entries', component: DummyComponent },
          { path: 'receivables', component: DummyComponent },
          { path: 'receivables/history', component: DummyComponent },
          { path: 'settings', component: DummyComponent },
          { path: 'settings/categories', component: DummyComponent },
        ]),
      ],
    });

    const fixture = TestBed.createComponent(TabBarComponent);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(initialUrl);
    fixture.detectChanges();
    return fixture;
  }

  function activeLabels(fixture: ReturnType<typeof TestBed.createComponent<TabBarComponent>>) {
    const anchors = (fixture.nativeElement as HTMLElement).querySelectorAll('a.tab-item');
    return Array.from(anchors)
      .filter((a) => a.classList.contains('active'))
      .map((a) => a.querySelector('.tab-label')?.textContent);
  }

  it('renders the 4 expected destinations', async () => {
    const fixture = await setup('/dashboard');
    const labels = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.tab-label'),
    ).map((el) => el.textContent);
    expect(labels).toEqual(['Dashboard', 'Lançamentos', 'A receber', 'Mais']);
  });

  it('highlights Dashboard on /dashboard', async () => {
    const fixture = await setup('/dashboard');
    expect(activeLabels(fixture)).toEqual(['Dashboard']);
  });

  it('highlights Dashboard on /dashboard/year (reached from the dashboard)', async () => {
    const fixture = await setup('/dashboard/year');
    expect(activeLabels(fixture)).toEqual(['Dashboard']);
  });

  it('highlights Lançamentos on /entries', async () => {
    const fixture = await setup('/entries');
    expect(activeLabels(fixture)).toEqual(['Lançamentos']);
  });

  it('highlights A receber on /receivables', async () => {
    const fixture = await setup('/receivables');
    expect(activeLabels(fixture)).toEqual(['A receber']);
  });

  it('highlights Mais on /settings', async () => {
    const fixture = await setup('/settings');
    expect(activeLabels(fixture)).toEqual(['Mais']);
  });

  it('highlights Mais on nested /settings/* routes', async () => {
    const fixture = await setup('/settings/categories');
    expect(activeLabels(fixture)).toEqual(['Mais']);
  });
});
