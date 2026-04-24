# Aura Stream Security Specification

## Data Invariants
1. A **User** profile can only be created or modified by the authenticated user with the matching UID.
2. An **Album** must have a valid `artistId` matching the creator's UID.
3. A **Track** must belong to an existing **Album** and have a matching `artistId`.
4. A **Video** must have a valid `artistId` matching the creator's UID.
5. Deletion of an **Album** is only permitted by the original artist.

## The "Dirty Dozen" Payloads (Deny Cases)
1. **Identity Spoofing**: Attempt to create a user profile with a UID different from the auth token.
2. **Elevated Privilege**: Attempt to set `isArtist: true` on someone else's profile.
3. **Ghost Album**: Create an album with an `artistId` belonging to another user.
4. **Orphaned Track**: Create a track for an album that doesn't exist.
5. **Unauthorized Track**: Add a track to someone else's album.
6. **Shadow Update**: Attempt to change the `artistId` of an existing album.
7. **Malicious Video**: Upload a video with an empty `videoUrl`.
8. **Resource Exhaustion**: Send an album title exceeding 200 characters.
9. **PII Leak**: Attempt to read private user emails without authorization.
10. **Terminal State Bypass**: Attempt to modify a track's `trackNumber` after it's been set.
11. **Spoofed Timestamp**: Provide a `createdAt` value from the client instead of using `serverTimestamp`.
12. **Unverified Write**: Attempt to upload content without a verified email (if required).

## Test Runner (Logic Check)
All write operations for the above payloads must return `PERMISSION_DENIED`.
