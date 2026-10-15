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

/** Lets the async from(getIdToken()) chain settle before asserting. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function setup(token: string | null) {
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
      { provide: AuthService, useValue: { getIdToken: () => Promise.resolve(token) } },
    ],
  });
  return {
    http: TestBed.inject(HttpClient),
    httpMock: TestBed.inject(HttpTestingController),
  };
}

describe('authInterceptor', () => {
  it('adds the Bearer header when a token is available', async () => {
    const { http, httpMock } = setup('tok-123');
    http.get('/health').subscribe();
    await settle();

    const req = httpMock.expectOne('/health');
    expect(req.request.headers.get('Authorization')).toBe('Bearer tok-123');
    req.flush({});
    httpMock.verify();
  });

  it('leaves the request unauthenticated when there is no token', async () => {
    const { http, httpMock } = setup(null);
    http.get('/health').subscribe();
    await settle();

    const req = httpMock.expectOne('/health');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
    httpMock.verify();
  });
});
