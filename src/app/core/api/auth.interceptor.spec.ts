import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../auth/auth.service';
import { API_V1_BASE_URL } from './api-base-url';

/** Lets the async from(getIdToken()) chain settle before asserting. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function setup(token: string | null) {
  const getIdToken = vi.fn().mockResolvedValue(token);
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
      { provide: AuthService, useValue: { getIdToken } },
    ],
  });
  return {
    http: TestBed.inject(HttpClient),
    httpMock: TestBed.inject(HttpTestingController),
    getIdToken,
  };
}

describe('authInterceptor', () => {
  it('adds the Bearer header when a token is available', async () => {
    const { http, httpMock } = setup('tok-123');
    http.get(`${API_V1_BASE_URL}/health`).subscribe();
    await settle();

    const req = httpMock.expectOne(`${API_V1_BASE_URL}/health`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer tok-123');
    req.flush({});
    httpMock.verify();
  });

  it('leaves the request unauthenticated when there is no token', async () => {
    const { http, httpMock } = setup(null);
    http.get(`${API_V1_BASE_URL}/health`).subscribe();
    await settle();

    const req = httpMock.expectOne(`${API_V1_BASE_URL}/health`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
    httpMock.verify();
  });

  it('does not touch requests outside the API base URL', async () => {
    const { http, httpMock, getIdToken } = setup('tok-123');
    http.get('https://third-party.example.com/widget').subscribe();
    await settle();

    const req = httpMock.expectOne('https://third-party.example.com/widget');
    expect(req.request.headers.has('Authorization')).toBe(false);
    expect(getIdToken).not.toHaveBeenCalled();
    req.flush({});
    httpMock.verify();
  });
});
