import { config, isProduction } from '../config';

function allowedHosts() {
  const hosts = new Set(config.allowedVerificationHosts);
  try {
    hosts.add(new URL(config.appUrl).hostname);
  } catch {
    // APP_URL validation is handled when a request is made.
  }
  if (!isProduction) {
    hosts.add('localhost');
    hosts.add('127.0.0.1');
    hosts.add('::1');
  }
  return hosts;
}

export function assertSafeVerificationUrl(raw: string) {
  const url = new URL(raw);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only HTTP and HTTPS verification targets are allowed.');
  }
  if (url.username || url.password) {
    throw new Error('Verification URLs cannot contain embedded credentials.');
  }
  if (!allowedHosts().has(url.hostname)) {
    throw new Error(
      'Verification host "' +
        url.hostname +
        '" is not allow-listed. Configure ALLOWED_VERIFICATION_HOSTS explicitly.'
    );
  }
  return url;
}

export async function verifyHttpTarget(raw: string) {
  const url = assertSafeVerificationUrl(raw);
  const started = Date.now();
  const response = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
  });

  return {
    url: url.toString(),
    ok: response.ok,
    status: response.status,
    contentType: response.headers.get('content-type'),
    durationMs: Date.now() - started,
    checkedAt: new Date().toISOString(),
  };
}
