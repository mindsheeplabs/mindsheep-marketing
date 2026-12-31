# Enquiry forms: how they work and how to release them

An enquiry is saved to disk, then the visitor sees thanks, then it is emailed.
If it can't be saved, the visitor is told it did not send. If the email fails it
is retried (5 minutes, doubling to 6 hours) and an alert is raised, when alerts
are set up. Logs and alerts never contain what a visitor typed.

Alerts go to the Hub. Only a fault that stops enquiries being saved rings like an alarm,
at most every 3 hours. A failed email sends a normal alert, because that enquiry is saved.
Going over the hourly limit also sends a normal alert, at most every 3 hours, because a
stranger could cause it on purpose.

## Set up in Dokploy before release

1. A named volume mounted at `/data/contact`. Without it the forms refuse enquiries.
2. Environment settings:

| Name | What it is |
| --- | --- |
| `CONTACT_FROM` | The sender: a plain address on mindsheep.com.au that is nobody's sign-in |
| `CONTACT_TO` | Who gets the enquiries, comma-separated |
| `CONTACT_ALERT_URL`, `CONTACT_ALERT_KEY` | The Hub's address (`https://hub.mindsheeplabs.com/v1/notify`), and this site's own key, made in the Hub's Systems tab with only "post items and notifications" |

Email goes through Google's relay (`smtp-relay.gmail.com`, port 587, encrypted).
There is no password: the relay must list this server's own address, and accepts
senders only on our Workspace domains.

The sender is `website@mindsheep.com.au`. It has no mailbox, so mail sent to it is refused;
replies go to the person who enquired. Don't create a user with that name: it would
become a sign-in.

Cloudflare keeps old pages after a release, and they point to files the new version
doesn't have. Clear its cache as soon as the new version is running, and check the
plain addresses, not ones ending in `?v=`.

## After release

1. The start-up log says `[contact] storage: ok; email: set`.
2. Send one test enquiry. It arrives, not in spam, with SPF, DKIM and DMARC passing.
3. Redeploy, and check the saved file is still there.
4. Clear Cloudflare's cache for the site.
5. After about a quiet week, remove `RESEND_API_KEY` from the app and revoke that key.

## Where enquiries are

`pending/` holds enquiries not emailed yet; they are never deleted. `sent/` holds
emailed ones, deleted after 729 days, because the privacy page says up to 2 years. The forms
refuse enquiries at 5,000 stored; an alert is raised from 4,000. The volume has no
backup: the email is the second copy.

Before moving server: check `pending/` is empty or copy it across, and check the
relay lists the new server. To go back, redeploy the previous release while its
`RESEND_API_KEY` is still set; first check `pending/` is empty.

Tests: `npm run build && npm run test:contact`. Nothing leaves the computer.
