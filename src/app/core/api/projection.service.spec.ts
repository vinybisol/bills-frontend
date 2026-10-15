import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectionService, type ProjectionResult } from './projection.service';

describe('ProjectionService', () => {
  let service: ProjectionService;
  let httpMock: HttpTestingController;

  const result: ProjectionResult = {
    year: 2026,
    billEntriesCreated: 84,
    incomeEntriesCreated: 24,
    skipped: 0,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProjectionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('POST /api/projection/{year} sends request with correct URL', () => {
    let response: ProjectionResult | undefined;
    service.generateYear(2026).subscribe((r) => (response = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/projection/2026'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();
    req.flush(result);

    expect(response).toEqual(result);
  });

  it('encodes the year in the URL path', () => {
    service.generateYear(2027).subscribe();
    const req = httpMock.expectOne((r) => r.url.endsWith('/projection/2027'));
    expect(req.request.method).toBe('POST');
    req.flush({ ...result, year: 2027 });
  });
});
