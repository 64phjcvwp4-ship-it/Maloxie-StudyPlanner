export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read/Write',
    operation: 'get',
    path: '/users/userA/planner/state',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    operation: 'get',
    path: '/users/userA/private/profile',
    auth: { uid: 'userB', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-User Planner Write',
    operation: 'update',
    path: '/users/userA/planner/state',
    auth: { uid: 'userB', email_verified: true },
    payload: { dailyStudyGoalHours: 8 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/users/userA/planner/state',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userB', dailyStudyGoalHours: 4.5 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/users/userA/private/profile',
    auth: { uid: 'userA', email_verified: false },
    payload: { uid: 'userA', email: 'spoof@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection',
    operation: 'update',
    path: '/users/userA/private/profile',
    auth: { uid: 'userA', email_verified: true },
    payload: { isAdmin: true, displayName: 'Attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Owner Mutation on Update',
    operation: 'update',
    path: '/users/userA/planner/state',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-Forged Timestamp',
    operation: 'create',
    path: '/users/userA/planner/state',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userA', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path ID Poisoning',
    operation: 'create',
    path: '/users/userA/planner/otherDoc',
    auth: { uid: 'userA', email_verified: true },
    payload: { ownerId: 'userA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Bounded Array Overflow',
    operation: 'update',
    path: '/users/userA/planner/state',
    auth: { uid: 'userA', email_verified: true },
    payload: { subjects: new Array(101).fill({ id: 'x' }) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Pomodoro Out-of-Range Poisoning',
    operation: 'update',
    path: '/users/userA/planner/state',
    auth: { uid: 'userA', email_verified: true },
    payload: { pomodoroSettings: { workMins: 9999, shortBreakMins: 5, longBreakMins: 15 } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Blanket Collection Listing',
    operation: 'list',
    path: '/users/userA/planner',
    auth: { uid: 'userA', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
