import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import {
  SharedReceivablesService,
  type CreatedPersonAccessLink,
  type PersonAccessLink,
} from './shared-receivables.service';

describe('SharedReceivablesService', () => {
  let service: SharedReceivablesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SharedReceivablesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GET /persons/access-links returns the list', () => {
    const expected: PersonAccessLink[] = [
      { id: 1, personName: 'João', expiresAt: null, revokeAt: null },
    ];
    let result: PersonAccessLink[] | undefined;

    service.list().subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/persons/access-links'));
    expect(req.request.method).toBe('GET');
    req.flush(expected);

    expect(result).toEqual(expected);
  });

  it('GET maps an empty 204 body to an empty array', () => {
    let result: PersonAccessLink[] | undefined;

    service.list().subscribe((r) => (result = r));

    httpMock
      .expectOne((r) => r.url.endsWith('/persons/access-links'))
      .flush(null, { status: 204, statusText: 'No Content' });

    expect(result).toEqual([]);
  });

  it('POST /persons/access-links sends personId/expiresAt and returns the token', () => {
    const created: CreatedPersonAccessLink = { token: 'abc' };
    let result: CreatedPersonAccessLink | undefined;

    service
      .create({ personId: 7, expiresAt: '2026-12-31T23:59:00.000Z' })
      .subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/persons/access-links'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ personId: 7, expiresAt: '2026-12-31T23:59:00.000Z' });
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('PUT /persons/access-links/:id/revoke revokes the link', () => {
    let done = false;

    service.revoke(3).subscribe(() => (done = true));

    const req = httpMock.expectOne((r) => r.url.endsWith('/persons/access-links/3/revoke'));
    expect(req.request.method).toBe('PUT');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(done).toBe(true);
  });
});
