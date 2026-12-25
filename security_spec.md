# KinoUz Security Specification (Phase 0)

## 1. Data Invariants

1. **Public Movie Catalog, Admin-Only Writes (`/movies/{movieId}`)**
   - Anyone (signed-in or guest) can read (`get`, `list`) legal movie catalog metadata. No PII is stored on movie documents.
   - Only verified admins (`isAdmin()` with `email_verified == true` matching the bootstrapped admin email `kamolov44mirfayz44@gmail.com` or having an active `/admins/{uid}` record) can `create`, `update`, or `delete` movies.
   - Every movie write must pass `isValidMovie()`, strictly validating key allowlists, field types, string sizes, enum values, HTTPS/local-asset URL patterns, bounded `videoSources` array (`size() <= 4`), and server timestamps (`request.time`).
   - On `update`, `ownerId` and `createdAt` are strictly immutable.

2. **Private Per-User Favorites (`/users/{userId}/favorites/{movieId}`)**
   - Strictly isolated to the owning user (`request.auth.uid == userId`).
   - Creating a favorite requires `email_verified == true`, `incoming().userId == userId`, `incoming().movieId == movieId`, `createdAt == request.time`, and that `/movies/{movieId}` exists (`exists()`).
   - No cross-user read, list, create, update, or delete is permitted.

3. **Admin Registry (`/admins/{adminUid}`)**
   - Non-bootstrapped users cannot self-promote or create/modify `/admins/{uid}` records.
   - Only the owner can `get` their own admin record to verify UI state; only the bootstrapped verified admin can `list`, `create`, `update`, or `delete` admin role documents.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)

1. **Unauthenticated Movie Creation**: Anonymous client tries `create /movies/hack1` -> DENIED (`isAdmin()` false).
2. **Non-Admin Verified User Movie Creation**: Regular signed-in user tries `create /movies/hack2` -> DENIED (`isAdmin()` false).
3. **Email Spoof Attack**: Unverified account with `email == 'kamolov44mirfayz44@gmail.com'` and `email_verified == false` tries `create /movies/spoof` -> DENIED.
4. **Shadow Field Injection on Movie**: Admin includes extra field `isVerified: true` on `create` -> DENIED (`hasOnly(...)` rejects ghost key).
5. **Javascript Scheme XSS URL**: Admin submits `videoUrl: "javascript:alert(1)"` -> DENIED (`matches('^https://.+')`).
6. **ID Poisoning Attack**: Client targets `/movies/` + 200-char junk ID -> DENIED (`isValidId()` rejects `size() > 128`).
7. **Unbounded Array Poisoning**: Admin passes `videoSources` with 10 entries -> DENIED (`size() <= 4`).
8. **Forged Owner / Timestamp**: Admin passes `ownerId: "otherUid"` or past `createdAt` -> DENIED (`ownerId == request.auth.uid` and `createdAt == request.time`).
9. **Immutable Field Mutation**: Admin updates `createdAt` or `ownerId` on existing movie -> DENIED (`affectedKeys().hasOnly(...)` + equality check).
10. **Cross-User Favorite Read**: User A tries `get` or `list` on `/users/userB/favorites` -> DENIED (`request.auth.uid == userId`).
11. **Orphan Favorite Write**: User A creates favorite referencing nonexistent `movieId: "does_not_exist"` -> DENIED (`exists()` check).
12. **Self-Role Escalation**: Regular user writes `/admins/{ownUid}` -> DENIED (only bootstrapped verified admin can write `/admins`).
