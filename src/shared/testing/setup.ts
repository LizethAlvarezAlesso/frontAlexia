import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Los adaptadores mock simulan latencia: 1 s (por defecto) no alcanza en equipos con carga.
configure({ asyncUtilTimeout: 5000 });

afterEach(cleanup);
