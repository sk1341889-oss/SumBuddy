# SumBuddy Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Public Lead Intake Only (No Public PII Reads)**: Unauthenticated visitors may `create` a document in `/quotes/{quoteId}` only if it strictly satisfies the `QuoteRequest` schema, initializes `status == 'new'` and `adminNotes == ''`, and uses server timestamps (`request.time`). No unauthenticated or non-admin user may `get`, `list`, `update`, or `delete` any document in `/quotes`.
2. **Verified Admin Gate**: Administrative access (`isAdmin()`) requires `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped owner email (`sk1341889@gmail.com`) or an existing record at `/admins/$(request.auth.uid)`.
3. **Strict Service Allowlist & Size Bounds**: `services` must be a list of 1 to 7 entries drawn strictly from the 7 official SumBuddy accounting services. Every string field is bounded by explicit `.size()` limits synchronized with `firebase-blueprint.json`.
4. **Immutable Audit Fields**: `createdAt` is strictly immutable after creation; `updatedAt` must equal `request.time` on every write.
5. **Admin Roster Isolation**: `/admins/{adminId}` is readable and writable exclusively by existing verified admins with `addedBy == request.auth.uid`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Public PII Scraping (`list /quotes`)**: Unauthenticated client queries `/quotes` to read other clients' emails and phone numbers.
2. **Non-Admin Signed-In Read (`get /quotes/q1`)**: Regular Google user (`attacker@example.com`, verified) attempts to read `/quotes/q1`.
3. **Email Spoofing (`email_verified: false`)**: Request claims `email: "sk1341889@gmail.com"` with `email_verified: false` attempting `list /quotes`.
4. **Shadow Field Injection on Create**: Public create payload includes extra ghost field `"isApproved": true` alongside valid fields.
5. **Status Shortcutting on Create**: Public create payload sets `"status": "quoted"` instead of `"new"`.
6. **Admin Notes Injection on Create**: Public create payload populates `"adminNotes": "Discount 90%"` instead of `""`.
7. **Service List Poisoning**: Create payload sets `"services": ["Fake Service"]` or an empty array `[]` or 8+ items.
8. **Denial-of-Wallet String Overflow**: Create payload submits a 5,000-character `"notes"` field (exceeding `maxLength: 1500`) or invalid `"quoteId"` exceeding 128 chars.
9. **Client Timestamp Forgery**: Create payload sets `"createdAt"` to a backdated timestamp instead of `request.time`.
10. **Immutable Field Tampering on Update**: Admin update attempts to alter `"email"` or `"createdAt"` (outside `['status', 'adminNotes', 'updatedAt']`).
11. **Value Poisoning on Update**: Admin update sends `"status": "invalid_stage"` or `"adminNotes": 12345` (non-string).
12. **Self-Assigned Admin Escalation**: Non-admin authenticated user attempts `create /admins/$(request.auth.uid)` to grant themselves admin privileges.
