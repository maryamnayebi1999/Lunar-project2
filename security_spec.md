# LUNAR Security Specification (Firestore Rules TDD)

## 1. Data Invariants
1. Every document under `/users/{userId}` and `/users/{userId}/slices/{sliceId}` belongs exclusively to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. PII (`email`, `displayName`, `photoURL`) stored on `/users/{userId}` is readable and writable **only** by the owner. No blanket `isSignedIn()` reads exist.
3. No `list` query is allowed on `/users` (prevents enumerating other users' profiles or emails).
4. Subcollection `/users/{userId}/slices/{sliceId}` enforces the Master Gate (`exists(/databases/$(database)/documents/users/$(userId))`) and validates `sliceId == incoming().sliceKey` with an explicit allowlist: `['core', 'planning', 'life', 'knowledge', 'planner', 'settings']`.
5. `ownerId`, `createdAt` (on UserProfile), and `sliceKey` (on StateSlice) are immutable after creation.
6. All timestamps (`createdAt`, `updatedAt`) must equal `request.time`.
7. `payload` must be a native Firestore `map` (never a stringified JSON blob).

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Read**: `get /users/alice` with `auth = null`.
2. **Cross-Tenant Profile Read (PII Leak)**: `get /users/alice` as `bob`.
3. **User Enumeration**: `list /users` as `bob`.
4. **Unverified Email Write**: `create /users/alice` with `email_verified = false`.
5. **Identity Spoofing on Create**: `create /users/alice` as `alice` with `{ ownerId: "bob", ... }`.
6. **Shadow Field Injection**: `create /users/alice` with extra field `isAdmin: true`.
7. **Forged Timestamp**: `create /users/alice` with client-provided `updatedAt` != `request.time`.
8. **Cross-Tenant Slice Read**: `list /users/alice/slices` as `bob`.
9. **ID Poisoning**: `create /users/alice/slices/../../bad$id` with invalid characters.
10. **Invalid Slice Key / Schema Drift**: `create /users/alice/slices/unknown` with `sliceKey: "unknown"`.
11. **Value Poisoning (JSON String instead of Map)**: `update /users/alice/slices/core` with `payload: "{\"xp\":99999}"`.
12. **Immutable Field Tampering**: `update /users/alice/slices/core` changing `ownerId` or `sliceKey`.
