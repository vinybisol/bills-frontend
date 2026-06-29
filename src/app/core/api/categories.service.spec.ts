import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoriesService, type Category } from './categories.service';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoriesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GET /categories returns the list', () => {
    const expected: Category[] = [{ id: '1', name: 'Mercado', active: true }];
    let result: Category[] | undefined;

    service.list().subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/categories'));
    expect(req.request.method).toBe('GET');
    req.flush(expected);

    expect(result).toEqual(expected);
  });

  it('POST /categories sends the name and returns the created category', () => {
    const created: Category = { id: '2', name: 'Transporte', active: true };
    let result: Category | undefined;

    service.create({ name: 'Transporte' }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/categories'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Transporte' });
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('PATCH /categories/:id updates the name', () => {
    const updated: Category = { id: '1', name: 'Mercado e Feira', active: true };
    let result: Category | undefined;

    service.update('1', { name: 'Mercado e Feira' }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/categories/1'));
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ name: 'Mercado e Feira' });
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('DELETE /categories/:id soft-deletes the category', () => {
    let completed = false;

    service.deactivate('1').subscribe(() => (completed = true));

    const req = httpMock.expectOne((r) => r.url.endsWith('/categories/1'));
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completed).toBe(true);
  });
});
