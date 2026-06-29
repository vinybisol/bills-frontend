import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PeopleService, type Person } from './people.service';

describe('PeopleService', () => {
  let service: PeopleService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PeopleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GET /persons returns the list', () => {
    const expected: Person[] = [{ id: '1', name: 'João', active: true }];
    let result: Person[] | undefined;

    service.list().subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/persons'));
    expect(req.request.method).toBe('GET');
    req.flush(expected);

    expect(result).toEqual(expected);
  });

  it('POST /persons sends the name and returns the created person', () => {
    const created: Person = { id: '2', name: 'Maria', active: true };
    let result: Person | undefined;

    service.create({ name: 'Maria' }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/persons'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Maria' });
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('PUT /persons/:id updates the name', () => {
    const updated: Person = { id: '1', name: 'João Silva', active: true };
    let result: Person | undefined;

    service.update('1', { name: 'João Silva' }).subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/persons/1'));
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'João Silva' });
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('DELETE /persons/:id soft-deletes the person', () => {
    let completed = false;

    service.deactivate('1').subscribe(() => (completed = true));

    const req = httpMock.expectOne((r) => r.url.endsWith('/persons/1'));
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completed).toBe(true);
  });
});
