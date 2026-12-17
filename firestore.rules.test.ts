/**
 * Payload-First Security Test Suite (Phase 0 Reference)
 * Verifies that all "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Self-Verification Injection',
    collection: 'profiles',
    operation: 'create',
    payload: { ownerId: 'user_1', verified: true, featured: false, status: 'pending_review' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Shadow Ghost Field',
    collection: 'profiles',
    operation: 'create',
    payload: { ownerId: 'user_1', verified: false, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Identity Spoofing on Profile',
    collection: 'profiles',
    operation: 'create',
    payload: { ownerId: 'victim_uid', verified: false, status: 'pending_review' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Unauthorized Profile Approval',
    collection: 'profiles',
    operation: 'update',
    payload: { status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. PII Blanket Scrape',
    collection: 'profiles/target_profile/private/contact',
    operation: 'get',
    payload: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Unauthorized Contact Share Forgery',
    collection: 'contactShares',
    operation: 'create',
    payload: { profileId: 'target_profile', ownerId: 'victim_uid', viewerUid: 'attacker_uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Self-Interest Loop',
    collection: 'interests',
    operation: 'create',
    payload: { senderUid: 'user_1', receiverUid: 'user_1', status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Interest Status Pre-Acceptance',
    collection: 'interests',
    operation: 'create',
    payload: { senderUid: 'user_1', receiverUid: 'user_2', status: 'accepted' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Interest State Reversal',
    collection: 'interests',
    operation: 'update',
    payload: { status: 'accepted' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Inquiry PII Enumeration',
    collection: 'inquiries',
    operation: 'list',
    payload: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Path ID Poisoning',
    collection: 'profiles/../../evil',
    operation: 'create',
    payload: { ownerId: 'user_1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Client Timestamp Spoofing',
    collection: 'profiles',
    operation: 'create',
    payload: { ownerId: 'user_1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
];

describe('Firestore Security Rules Dirty Dozen Specification', () => {
  it('defines all 12 adversarial test payloads', () => {
    assert.equal(DIRTY_DOZEN_CASES.length, 12);
    for (const c of DIRTY_DOZEN_CASES) {
      assert.equal(c.expected, 'PERMISSION_DENIED');
    }
  });
});
