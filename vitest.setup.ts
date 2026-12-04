import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Without it every render keeps its tree in the document.body: the queries find the nodes of the previous tests
afterEach(cleanup);
