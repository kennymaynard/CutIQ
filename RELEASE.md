# CutIQ beta operations

Use the recovery-latest-cutiq branch. Keep administrator credentials outside the repository and Hosting directory. Run the tests with project dependencies installed, Node 22 or newer and Java 21. The deletion tests use demo Firestore, simulated identity and simulated bucket clients.

## Before inviting users

- Assign a person to review accountSupport and accountDeletionRequests in the Firebase console. Check both daily during beta. Neither collection sends email automatically. Publish a monitored contact for people who cannot sign in. Review the privacy notice and terms with the operator and qualified counsel, including actual retention periods, school permissions, age requirements and video processing. The guardian checkbox records a declaration. It cannot verify identity. Review existing minor accounts separately.
- Record the current Hosting release and deployed rules. Compare deployed rules against this branch before replacing them. Check for changes made directly in the console. Confirm account, project and billing access.
- In Google Cloud, configure Firestore scheduled backups with an approved retention period. Check the first successful backup and restore to a separate test database. Restrict access and verify sample record counts before removing the test copy. Separately review Storage recovery settings, Firebase Authentication recovery and provider retention. Track deletion requests through any restore so removed accounts and files are not republished.
- Set budget alerts with monitored recipients for Firebase and Google Cloud, review Gemini quotas and Cloudflare usage, and test notifications. Configure uptime checks for the home page and Worker health endpoint. Keep credentials, athlete data and videos out of logs.
- Verify the configured weight classes, allowance dates, minimum and resets against current official records with an authorized assessor. Test above, below and exactly at limits, corrections, missing data and January rollover. Check nutritional values and ingredients against the actual products with a qualified reviewer. Do not treat filtering as allergy clearance.

## Owner setup

Use Node 22, Java 21, the Firebase CLI and a clean checkout. Check that the project is on Blaze before deploying Cloud Functions. Review billing and budget alerts first. The separate firebase.owner.json targets only the cutiqowner codebase in us-central1. The runtime identity needs Firestore document read/write and Firebase Authentication user read/list/update access. Check its permissions before rollout. Do not put service account keys in Hosting or Git.

In Firebase Authentication, verify the intended owner's email and copy the account UID. At the CUTIQ_OWNER_UID prompt supply that exact UID. Check any previously saved value in owner-api/.env.cutiq-a8494 before redeploying. Keep that file local. To rotate access, replace the UID and redeploy the function. Verify access is denied to the previous owner. Team roles do not grant owner access.

## Deploy in order

The signup batch includes an accountConsents receipt. Deploy rules first. The existing Worker and Storage rules are unchanged.

```sh
npm ci --prefix owner-api &&
npm test &&
npx --yes firebase-tools@13.35.1 emulators:exec --project demo-cutiq-team-rules --only firestore "node --test owner-api/owner.test.cjs" &&
firebase deploy --only firestore:rules --project cutiq-a8494 &&
firebase deploy --only functions:cutiqowner --config firebase.owner.json --project cutiq-a8494 &&
firebase deploy --only hosting --project cutiq-a8494 &&
node scripts/check-release.cjs
```

The read-only check compares hosted files against this checkout and checks food service availability. It returns a nonzero exit code on differences. Run from a trusted release checkout. It does not check deployed Firebase permissions or AI billing.

Open https://cutiq-a8494.web.app/owner.html in a separate browser profile. Confirm an ordinary athlete and coach are denied, then sign in with the verified owner account. Sign out after use. A fresh sign-in is required after one hour. Use disposable users to check the following before inviting testers.

- Refresh loads up to 1,000 entries per source. Each reload or successful change incurs reads. Check the partial results banner before relying on counts. Seven-day usage counts distinct accounts by latest sign-in.
- Disable and restore a test account. Existing tokens may remain valid until expiry. Pause and restore team staff access. Head coaches retain their own control.
- Invite an existing account or approve a request. The tester accepts an invitation in Settings after email verification. Beta membership controls diagnostics and does not restrict general signup. No invitations or replies go out by email.
- Confirm a private support reply appears when the user reopens Settings. The sender can close the answered report. Test optional diagnostic sharing in a test account. Only the latest section, category and time are recorded under its UID. Check removal after opt-out.
- Marking a deletion request reviewed leaves it pending. Follow the deletion procedure below for actual removal.

Before opening signup, use disposable test accounts on iPhone and Android. Test registration, password reset, coach invitations, staff removal, sharing and revocation, meal logging, barcode scanning with and without camera permission, and the support queue. Use authorized non-sensitive footage to check upload at 500,000,000 bytes, oversize rejection, cancellation, saved-video analysis and temporary cleanup. Test recovery under interrupted connectivity.

If deployment fails, pause new registrations. Use Firebase Hosting release history to restore a known good release only after checking its account deletion behavior. The prior version has an unsafe deletion button. Prefer a forward fix or maintenance page. Keep rules compatible with existing request data.

## Reports

Open the accountSupport document for the reporting UID in Firestore. Add a string field named reply to show a response in Settings. Never ask for credentials. Remove resolved reports after the user has read the response and the applicable retention policy allows removal. That frees the report slot.

## Account removal

This is a manual operator workflow. The app cannot run the admin tool. Use a trusted machine with Application Default Credentials scoped for the project, no emulator variables and no credentials in source control. Process a single confirmed request at a time. Do not use a bulk loop.

1. Inspect the pending request and UID against Authentication. Check for school or team retention issues. Run the read-only preview from the repository root with the actual UID in place of ACCOUNT_UID.

   ```sh
   node scripts/delete-account.cjs ACCOUNT_UID
   ```

2. Review team ownership, invitations, attendance, notes, academic records, shared reports and exports separately. The tool stops for coach-owned team data or legacy memberships. Arrange authorized transfer or retention before proceeding. Do not delete a team to clear a warning. Team-owned records about a former athlete and copies outside the service require separate disposition. If the user withdrew their request, stop.
3. After confirming the active request, run the following to claim it, disable login and revoke refresh tokens. This ends the withdrawal period.

   ```sh
   node scripts/delete-account.cjs ACCOUNT_UID begin --confirm=ACCOUNT_UID
   ```

4. Wait at least 65 minutes after successful disablement for existing ID tokens to expire. Recheck identity and team records. The next command permanently removes active personal data, associated shares, video objects and the login.

   ```sh
   node scripts/delete-account.cjs ACCOUNT_UID finish --confirm=ACCOUNT_UID
   ```

5. A failed operation keeps its request. Inspect the cause, then retry the failed stage. Repeating begin restarts the waiting period. Verify the Auth user, personal subcollections, memberships and Storage prefix are absent. Check for late writes or uploads and review separately retained copies. Confirm the process with a disposable account in staging before using it on real data.

## References

- [Firebase session management](https://firebase.google.com/docs/auth/admin/manage-sessions)
- [Firestore data deletion](https://firebase.google.com/docs/firestore/manage-data/delete-data)
- [Scheduled backups](https://cloud.google.com/firestore/native/docs/backups)
- [Firebase billing alerts](https://firebase.google.com/docs/projects/billing/avoid-surprise-bills)
