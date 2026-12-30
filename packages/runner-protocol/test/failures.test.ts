// de qué tipo es el fallo de un segmento según su texto: los de falta de sesión de cada cli, tal como los cierra el daemon.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RUN_BACKEND_UNAVAILABLE_ERROR, RUN_FAILURE_KIND, RUN_WORKDIR_FAILED_PREFIX, classifyRunFailure } from '../src/index.js';

const AUTH: Record<string, string> = {
  'claude caducado': 'claude terminó con error (success): Failed to authenticate: OAuth session expired and could not be refreshed',
  'claude sin login': 'claude terminó con error (success): Not logged in · Please run /login',
  'codex sin sesión': 'codex terminó el turno con error: unexpected status 401 Unauthorized: Missing bearer or basic authentication in header, url: https://api.openai.com/v1/responses',
  'codex con la clave rechazada': 'codex terminó el turno con error: unexpected status 401 Unauthorized: Incorrect API key provided: clave-no***lida.',
  'codex caducado': 'codex terminó el turno con error: Your access token could not be refreshed. Please log out and sign in again.',
  'codex sin poder refrescar': 'codex terminó el turno con error: Your authentication session could not be refreshed automatically. Please log out and sign in again.',
  'opencode con la clave rechazada': 'Authentication required: provider authentication required',
};

const OTHER: readonly string[] = [
  "You've hit your 5-hour limit",
  'timeout: el run superó el tiempo máximo',
  'codex terminó el turno con error: unexpected status 429 Too Many Requests: rate limit reached',
  'codex terminó el turno con error: unexpected status 503 Service Unavailable',
  'opencode terminó el turno con refusal',
];

test('la falta de sesión de claude, codex y opencode es auth', () => {
  Object.entries(AUTH).forEach(([name, error]) => assert.equal(classifyRunFailure(error), RUN_FAILURE_KIND.auth, name));
});

test('lo que no es la sesión no es auth', () => {
  OTHER.forEach((error) => assert.equal(classifyRunFailure(error), null, error));
  assert.equal(classifyRunFailure(null), null);
  assert.equal(classifyRunFailure(RUN_BACKEND_UNAVAILABLE_ERROR), RUN_FAILURE_KIND.backend);
  assert.equal(classifyRunFailure(`${RUN_WORKDIR_FAILED_PREFIX}: unexpected status 401 Unauthorized`), RUN_FAILURE_KIND.workdir);
});
