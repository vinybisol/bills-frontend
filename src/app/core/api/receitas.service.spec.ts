import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ReceitasService, type Receita } from './receitas.service';

describe('ReceitasService', () => {
  let service: ReceitasService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReceitasService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GET /incomes returns the list', () => {
    const expected: Receita[] = [
      { id: '1', name: 'Salário', kind: 'recurring', defaultAmount: 3000, active: true },
    ];
    let result: Receita[] | undefined;

    service.list().subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/incomes'));
    expect(req.request.method).toBe('GET');
    req.flush(expected);

    expect(result).toEqual(expected);
  });

  it('POST /incomes sends name/kind/defaultAmount and returns the created receita', () => {
    const created: Receita = {
      id: '2',
      name: 'Freelance',
      kind: 'one_off',
      defaultAmount: 500,
      active: true,
    };
    let result: Receita | undefined;

    service.create({ name: 'Freelance', kind: 'one_off', defaultAmount: 500 }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/incomes'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Freelance', kind: 'one_off', defaultAmount: 500 });
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('PUT /incomes/:id updates the receita', () => {
    const updated: Receita = {
      id: '1',
      name: 'Salário Atualizado',
      kind: 'recurring',
      defaultAmount: 3500,
      active: true,
    };
    let result: Receita | undefined;

    service
      .update('1', { name: 'Salário Atualizado', kind: 'recurring', defaultAmount: 3500 })
      .subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/incomes/1'));
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      name: 'Salário Atualizado',
      kind: 'recurring',
      defaultAmount: 3500,
    });
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('DELETE /incomes/:id soft-deletes the receita', () => {
    let completed = false;

    service.deactivate('1').subscribe(() => (completed = true));

    const req = httpMock.expectOne((r) => r.url.endsWith('/incomes/1'));
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completed).toBe(true);
  });
});
