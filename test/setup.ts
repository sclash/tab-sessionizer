import { beforeEach } from 'vitest';
import { installChromeMock } from './mock-chrome.js';

beforeEach(() => {
  installChromeMock();
});
