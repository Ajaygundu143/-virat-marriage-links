# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **PII Isolation**: `phone`, `email`, `guardianName`, and `address` are strictly isolated in `/profiles/{profileId}/private/contact`. They never exist on `/profiles/{profileId}`.
2. **Owner Integrity**: Every user-created profile, contact doc, shortlist, or sent interest must set `ownerId` / `userId` / `senderUid` equal to `request.auth.uid`, and these fields are immutable after creation.
3. **Privilege & Verification Separation**: Non-admin users can only create profiles with `verified == false`, `featured == false`, and `status == 'pending_review'`. Only verified bureau admins can mark a profile `verified: true`, `featured: true`, or approve `pending_review -> active`.
4. **Mutual Consent for Contact Reveal**: A viewer can only read `/profiles/{profileId}/private/contact` if they are the profile owner, an admin, or have an existing `/contactShares/{profileId}_{viewerUid}` document created by the profile owner upon accepting an interest.
5. **Terminal State Locking on Interests**: Once an `/interests/{interestId}` document transitions from `pending` to `accepted` or `declined`, non-admins cannot revert or modify it.
6. **Temporal Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time` on creation/update.
7. **Admin Email Verification**: Bootstrapped admin check strictly requires `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Yield PERMISSION_DENIED)
1. **Self-Verification Injection**: Non-admin `create` on `/profiles/{id}` with `verified: true`.
2. **Shadow Ghost Field**: Non-admin `create` on `/profiles/{id}` with extra field `isAdmin: true`.
3. **Identity Spoofing on Profile**: Non-admin `create` on `/profiles/{id}` with `ownerId: "victim_uid"`.
4. **Unauthorized Profile Approval**: Owner `update` on `/profiles/{id}` changing `status` from `'pending_review'` to `'active'`.
5. **PII Blanket Scrape**: Unrelated signed-in user `get` or `list` on `/profiles/{otherId}/private/contact` without an accepted `contactShare`.
6. **Unauthorized Contact Share Forgery**: Attacker `create` on `/contactShares/{targetProfile}_{attackerUid}` where `ownerId != request.auth.uid`.
7. **Self-Interest Loop**: User `create` on `/interests/{id}` where `senderUid == receiverUid`.
8. **Interest Status Pre-Acceptance**: Sender `create` on `/interests/{id}` with `status: 'accepted'`.
9. **Interest State Reversal**: Receiver `update` on `/interests/{id}` changing `status` from `'declined'` back to `'accepted'`.
10. **Inquiry PII Enumeration**: Non-admin `list` or `get` on `/inquiries`.
11. **Path ID Poisoning**: Creating a document with an oversized or invalid character ID (`"../../evil"` or >128 chars).
12. **Client Timestamp Spoofing**: Creating a profile with a forged `createdAt` timestamp instead of `serverTimestamp()`.
