import { TestBed } from '@angular/core/testing';

import { ErrorNormalizer } from './error-normalizer';

describe('ErrorNormalizer', () => {
  let service: ErrorNormalizer;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ErrorNormalizer);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
