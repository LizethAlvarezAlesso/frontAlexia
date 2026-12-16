import { describe, expect, it } from 'vitest';
import { resolveApplicationLink } from '../utils/href.utils';

describe('resolveApplicationLink', () => {
  it('acepta rutas internas y URLs https', () => {
    expect(resolveApplicationLink('/users')).toEqual({ href: '/users', isExternal: false });
    expect(resolveApplicationLink('https://ejemplo.com/app')).toEqual({ href: 'https://ejemplo.com/app', isExternal: true });
  });

  it.each([undefined, '', 'javascript:alert(1)', '//sitio.com', '/\\sitio.com', 'http://ejemplo.com', 'data:text/html,x', 'users'])(
    'rechaza %s',
    (href) => expect(resolveApplicationLink(href)).toBeNull(),
  );
});
