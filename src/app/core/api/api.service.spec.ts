import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiService, type HealthResponse, type UserProfile } from './api.service';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('GET /health returns the app_user payload', () => {
    const expected: HealthResponse = { app_user: { id: 'user-1' } };
    let result: HealthResponse | undefined;

    service.getHealth().subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/health'));
    expect(req.request.method).toBe('GET');
    req.flush(expected);

    expect(result).toEqual(expected);
  });

  it('GET /me returns the user profile', () => {
    const expected: UserProfile = { id: 'user-1', name: 'Vini', email: 'v@b.com' };
    let result: UserProfile | undefined;

    service.getMe().subscribe((r) => (result = r));

    const req = httpMock.expectOne((r) => r.url.endsWith('/me'));
    expect(req.request.method).toBe('GET');
    req.flush(expected);

    expect(result).toEqual(expected);
  });
});
