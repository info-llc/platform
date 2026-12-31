// los worktrees que el gc de una máquina no borra solo (t#1045): lo que anuncia de cada uno en el claim (`worktrees`) y el
// cambio que pide borrar uno, por la cola del mapa de repos (`repo_edit`). decisiones:
// - dos clases. orphan = git ya no lo registra en su checkout, o su checkout ya no está mapeado; kept = sano, pero guarda
//   trabajo sin commitear o commits que ninguna rama ni remoto contiene. los huérfanos sin nada propio los borra la máquina
//   sola y no se anuncian; todo lo anunciado pide la confirmación de la persona, uno a uno.
// - `id` es opaco y sale de dónde está y de lo que guarda: si cambia algo entre verlo y borrarlo, el id ya no es el mismo y la
//   máquina lo rechaza. siempre vuelve a medir antes de borrar.
// - sin rutas de la máquina: `sample` son rutas relativas al repo, como las de un diff de turno.
// - sin capability: una máquina que no anuncia ninguno no recibe ese cambio (como repoProofs).
// non-goals: el cable v0.

export const RUNNER_WORKTREE_KIND = { orphan: 'orphan', kept: 'kept' } as const;
export type RunnerWorktreeKind = (typeof RUNNER_WORKTREE_KIND)[keyof typeof RUNNER_WORKTREE_KIND];

/** el cambio que borra uno: `candidateId` = su id; `repo` = el suyo, o '' sin repo legible. */
export const WORKTREE_REMOVE_ACTION = 'remove_worktree';

export interface RunnerWorktreeAnnounce {
  id: string;
  kind: RunnerWorktreeKind;
  // null = su checkout no da un repo legible.
  repo: string | null;
  // la conversación o el run que lo creó, si su nombre lo dice.
  runId: string | null;
  // ficheros que se perderían: sin commitear (kept) o cuyo contenido no está en ninguna ref (orphan). null = no se pudo mirar.
  files: number | null;
  // commits que se perderían; los de un huérfano sin registro no se pueden saber y cuentan 0: su contenido va en `files`.
  commits: number;
  sample: string[];
  // epoch ms del último uso.
  usedAt: number;
}
export const RUNNER_WORKTREES_MAX = 200;
export const RUNNER_WORKTREE_ID_MAX_CHARS = 64;
export const RUNNER_WORKTREE_SAMPLE_MAX = 5;
export const RUNNER_WORKTREE_PATH_MAX_CHARS = 200;
