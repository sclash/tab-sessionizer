import { describe, expect, it } from 'vitest';
import type { Session } from '../src/shared/types.js';
import {
  parseSessionsYaml,
  SessionYamlError,
  sessionsToYaml,
} from '../src/shared/session-yaml.js';

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    id: 'test-id-1',
    name: 'Test Session',
    tabs: [
      { url: 'https://example.com', title: 'Example', favIconUrl: '', index: 0 },
    ],
    createdAt: 1_700_000_000_000,
    lastUsed: 1_700_000_100_000,
    color: 'blue',
    ...overrides,
  };
}

function errorsOf(result: ReturnType<typeof parseSessionsYaml>) {
  return result.issues.filter(issue => issue.severity === 'error');
}

describe('sessionsToYaml / parseSessionsYaml round-trip', () => {
  it('round-trips sessions with ids, colors, timestamps and tabs', () => {
    const sessions: Session[] = [
      makeSession(),
      makeSession({
        id: 'test-id-2',
        name: 'Deep work',
        color: 'purple',
        tabs: [
          {
            url: 'https://docs.example.com/guide?q=1',
            title: 'Guide',
            favIconUrl: 'https://docs.example.com/favicon.ico',
            index: 0,
          },
          {
            url: 'https://news.ycombinator.com/',
            title: 'Hacker News',
            favIconUrl: '',
            index: 1,
          },
        ],
      }),
    ];

    const yaml = sessionsToYaml(sessions, new Date('2026-12-09T12:00:00.000Z'));
    const parsed = parseSessionsYaml(yaml);

    expect(errorsOf(parsed)).toEqual([]);
    expect(parsed.sessions).toEqual(sessions);
    expect(yaml).toContain('version: 1');
    expect(yaml).toContain('2026-12-09T12:00:00.000Z');
  });

  it('produces a YAML document with a sessions list', () => {
    const yaml = sessionsToYaml([makeSession()]);
    expect(yaml).toMatch(/^# Tab Sessionizer sessions/m);
    expect(yaml).toMatch(/^sessions:$/m);
  });
});

describe('parseSessionsYaml', () => {
  it('accepts URL-only tab shorthand and fills in defaults', () => {
    const parsed = parseSessionsYaml(
      [
        'sessions:',
        '  - name: Work',
        '    tabs:',
        '      - https://a.example/',
        '      - url: https://b.example/',
        '        title: B site',
        '',
      ].join('\n'),
    );

    expect(errorsOf(parsed)).toEqual([]);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0]?.tabs).toEqual([
      { url: 'https://a.example/', title: '', favIconUrl: '', index: 0 },
      { url: 'https://b.example/', title: 'B site', favIconUrl: '', index: 1 },
    ]);
  });

  it('accepts a bare top-level list of sessions', () => {
    const parsed = parseSessionsYaml(
      ['- name: One', '  tabs: []', '- name: Two', '  tabs: []', ''].join('\n'),
    );

    expect(parsed.sessions.map(session => session.name)).toEqual(['One', 'Two']);
  });

  it('keeps title and favIconUrl optional', () => {
    const parsed = parseSessionsYaml(
      ['sessions:', '  - name: Bare', '    tabs:', '      - https://bare.example/', ''].join('\n'),
    );

    expect(parsed.sessions[0]?.tabs[0]).toEqual({
      url: 'https://bare.example/',
      title: '',
      favIconUrl: '',
      index: 0,
    });
  });

  it('omits empty titles from exported YAML', () => {
    const yaml = sessionsToYaml([
      makeSession({
        tabs: [{ url: 'https://example.com', title: '', favIconUrl: '', index: 0 }],
      }),
    ]);

    expect(yaml).not.toMatch(/^\s+title:/m);
  });

  it('parses ISO timestamps into epoch milliseconds', () => {
    const parsed = parseSessionsYaml(
      [
        'sessions:',
        '  - name: Timed',
        '    createdAt: 2026-01-02T03:04:05.000Z',
        '    lastUsed: 1700000000000',
        '    tabs: []',
        '',
      ].join('\n'),
    );

    expect(parsed.sessions[0]?.createdAt).toBe(Date.parse('2026-01-02T03:04:05.000Z'));
    expect(parsed.sessions[0]?.lastUsed).toBe(1_700_000_000_000);
  });

  it('normalizes colors case-insensitively and warns about unknown ones', () => {
    const parsed = parseSessionsYaml(
      [
        'sessions:',
        '  - name: Colored',
        '    color: Blue',
        '    tabs: []',
        '  - name: Bad color',
        '    color: neon',
        '    tabs: []',
        '',
      ].join('\n'),
    );

    expect(parsed.sessions[0]?.color).toBe('blue');
    expect(parsed.sessions[1]?.color).toBeUndefined();
    expect(parsed.issues.some(issue => issue.severity === 'warning' && issue.path.endsWith('.color'))).toBe(true);
  });

  it('deduplicates tab URLs inside a session', () => {
    const parsed = parseSessionsYaml(
      [
        'sessions:',
        '  - name: Dupes',
        '    tabs:',
        '      - https://same.example/',
        '      - https://same.example/',
        '',
      ].join('\n'),
    );

    expect(parsed.sessions[0]?.tabs).toHaveLength(1);
    expect(parsed.issues.some(issue => issue.severity === 'warning' && issue.message.includes('Duplicate tab'))).toBe(true);
  });

  it('reports privileged and invalid URLs as errors and skips those tabs', () => {
    const parsed = parseSessionsYaml(
      [
        'sessions:',
        '  - name: Mostly bad',
        '    tabs:',
        '      - chrome://settings/',
        '      - javascript:alert(1)',
        '      - not a url',
        '      - https://ok.example/',
        '',
      ].join('\n'),
    );

    expect(parsed.sessions[0]?.tabs.map(tab => tab.url)).toEqual(['https://ok.example/']);
    expect(errorsOf(parsed)).toHaveLength(3);
  });

  it('reports a missing session name as an error and skips the session', () => {
    const parsed = parseSessionsYaml(['sessions:', '  - tabs: []', '  - name: Valid', '    tabs: []', ''].join('\n'));

    expect(parsed.sessions.map(session => session.name)).toEqual(['Valid']);
    expect(errorsOf(parsed)).toHaveLength(1);
    expect(errorsOf(parsed)[0]?.path).toBe('sessions[0].name');
  });

  it('warns and regenerates duplicate session ids', () => {
    const parsed = parseSessionsYaml(
      [
        'sessions:',
        '  - name: First',
        '    id: same-id',
        '    tabs: []',
        '  - name: Second',
        '    id: same-id',
        '    tabs: []',
        '',
      ].join('\n'),
    );

    expect(parsed.sessions[0]?.id).toBe('same-id');
    expect(parsed.sessions[1]?.id).toBeUndefined();
    expect(parsed.issues.some(issue => issue.message.includes('Duplicate session id'))).toBe(true);
  });

  it('tolerates comments and warns about unsupported versions', () => {
    const parsed = parseSessionsYaml(
      [
        '# a comment',
        'version: 99',
        'sessions:',
        '  - name: Commented # trailing comment',
        '    tabs: []',
        '',
      ].join('\n'),
    );

    expect(parsed.sessions[0]?.name).toBe('Commented');
    expect(parsed.issues.some(issue => issue.severity === 'warning' && issue.path === 'version')).toBe(true);
  });

  it('throws SessionYamlError for empty input', () => {
    expect(() => parseSessionsYaml('')).toThrow(SessionYamlError);
  });

  it('throws SessionYamlError for malformed YAML', () => {
    expect(() => parseSessionsYaml('sessions: [unclosed')).toThrow(SessionYamlError);
  });

  it('throws SessionYamlError when sessions is not a list', () => {
    expect(() => parseSessionsYaml('sessions: nope')).toThrow(SessionYamlError);
  });

  it('reports an error when there are no sessions at all', () => {
    const parsed = parseSessionsYaml('version: 1\nsessions: []\n');
    expect(errorsOf(parsed).length).toBeGreaterThan(0);
  });
});
