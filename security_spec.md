# Maloxie Firestore Security Specification

## Data Invariants
1. **Strict Ownership Isolation**: Every document under `/users/{userId}/private/profile` and `/users/{userId}/planner/state` is readable and writable exclusively when `request.auth != null && request.auth.uid == userId`.
2. **Verified Identity on Writes**: All `create`, `update`, and `delete` operations require `request.auth.token.email_verified == true`.
3. **Immutable Ownership & Creation Timestamps**: `uid` (on `UserProfile`), `ownerId` (on `PlannerDocument`), and `createdAt` can never be modified after creation. `createdAt` and `updatedAt` must equal `request.time` on creation, and `updatedAt` must equal `request.time` on updates.
4. **Zero-Trust Key & Type Enforcement**: All writes validate `keys().hasAll(...) && keys().hasOnly(...)` on schema payloads and `affectedKeys().hasOnly(...)` on updates to eliminate shadow-field injection.
5. **Bounded Collections & No Unneeded List Queries**: `list` is disabled (`allow list: if false;`) for both `/users/{userId}/private/{docId}` and `/users/{userId}/planner/{docId}`; arrays and maps have strict upper size bounds.

## The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading or writing `/users/userA/planner/state` with `request.auth == null`.
2. **Cross-User Read (PII Leak)**: Authenticated as `userB`, attempting `get` on `/users/userA/private/profile`.
3. **Cross-User Write**: Authenticated as `userB`, attempting `create` or `update` on `/users/userA/planner/state`.
4. **Identity Spoofing on Create**: Authenticated as `userA`, creating `/users/userA/planner/state` with `ownerId: "userB"`.
5. **Unverified Email Write**: Authenticated as `userA` with `email_verified: false`, attempting `create` on `/users/userA/private/profile`.
6. **Shadow Field Injection**: Authenticated as `userA`, updating `/users/userA/private/profile` with an unallowed ghost field `isAdmin: true`.
7. **Owner Mutation on Update**: Authenticated as `userA`, updating `/users/userA/planner/state` to change `ownerId` to `"userB"`.
8. **Client-Forged Timestamp**: Authenticated as `userA`, creating `/users/userA/planner/state` with `createdAt` set in the past instead of `request.time`.
9. **Path ID Poisoning**: Attempting `get` or `create` with a malformed `{docId}` (`"evil/../id"` or `"otherDoc"` != `"state"` / `"profile"`).
10. **Bounded Array Overflow**: Creating/updating `/users/userA/planner/state` with `subjects` exceeding 100 items or non-map element types.
11. **Pomodoro Out-of-Range Value Poisoning**: Updating `pomodoroSettings.workMins` to `-10` or `9999`.
12. **Blanket Collection Listing**: Authenticated as `userA`, calling `list` on `/users/userA/private` or `/users/userA/planner`.
