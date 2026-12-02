/**
 * Sauce Demo test users. The usernames and the shared password are public:
 * they are listed on the login page of the application itself.
 */
export interface User {
  username: string;
  password: string;
}

export const PASSWORD = 'secret_sauce';

export const users = {
  standard: { username: 'standard_user', password: PASSWORD },
  lockedOut: { username: 'locked_out_user', password: PASSWORD },
  performanceGlitch: { username: 'performance_glitch_user', password: PASSWORD },
  problem: { username: 'problem_user', password: PASSWORD },
  error: { username: 'error_user', password: PASSWORD },
  visual: { username: 'visual_user', password: PASSWORD },
} satisfies Record<string, User>;

export type UserKey = keyof typeof users;
