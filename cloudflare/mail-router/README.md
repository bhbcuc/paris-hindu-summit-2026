# Summit inbound mail

The separate `paris-hindu-summit-mail-router` Worker receives Cloudflare Email Routing messages. The website build does not release this Worker. See the [handoff checklist](../../docs/OPERATIONS.md) before changing ownership.

[The handler](src/index.ts) parses incoming mail, posts to configured archive endpoints in parallel and forwards to verified addresses in `FORWARD_TO`. The [configuration](cloudflare.config.ts) currently includes both `MAIL_ARCHIVE_ENDPOINT` for the website API and `CONVEX_MAIL_ENDPOINT` for the legacy archive. Keep `MAIL_INGEST_SECRET` synchronized across active receivers and the router. Store the secret outside Git.

## Transfer a mailbox

1. Verify the new recipient in Cloudflare Email Routing under Destination addresses.
2. Review the deployed settings and the versioned forwarding list together. Keep the old destination until the new one works.
3. Release the router separately through its authorized operator. Verify that Email Routing still targets this Worker.
4. With permission, send a non-sensitive test message. Confirm delivery and check the archive in Mail Desk and the router logs. Forwarding can succeed when archiving fails.
5. Remove the old destination after the owner confirms receipt. Recheck the deployed settings.

Outbound replies use Resend through the website Worker. Check its logs and sender configuration for outbound failures.
