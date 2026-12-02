# NYC 311 Watch UI

Use the loopback PALE Web Host with this App's staged registry, and a separate
Infra connection to load a seed or inject approved scenario events. The GUI
does not own the clock, database, authorization or a second session state.

Look up a local ID in the top form. Browse and filter by borough and as-of status below, with filters and matches side-by-side on desktop or stacked on mobile. Open a case and view only fields
known at the current time. Preview, discard, save, edit and remove a private
watch. Refresh to see new cases or local reminders after an Infra operation;
acknowledge a reminder without external delivery. The restricted scenario
profile hides write operations.

The reference NYC311 public lookup uses the original 311 confirmation number.
This sandbox uses deliberately nonfunctional local IDs. Private watch and
activity controls are sandbox features, not a representation of city account
access or a reproduction of a private government page.

## Routes and Host

The December GUI uses same-origin App CSS via current PALE Web Host
configuration (main `a53babc328865678d04ca6d971ae7e4e0a3273ca` or newer with the
same App stylesheet support). Open the Host access URL as supplied.
Within that browser session, the hash routes are `#/lookup`,
`#/not-found?case_id=...`, `#/request?request=...`,
`#/watch?request=...`, `#/preview?request=...&changes=...`,
`#/remove?request=...`, and `#/activity`. For first access directly to an
App view within a fresh browser context, append `&route=` plus the
URL-encoded route (without its leading `#`) to your Host access link. That token is
removed immediately upon initialization. Browser navigation preserves lookup,
selection and draft fields; it never writes a watch or acknowledgement on load.
Preview and removal versions are retained for the current history entry.
Confirmation, optimistic concurrency and policy remain Core-backed.
