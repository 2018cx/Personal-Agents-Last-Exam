# Home Repair Slots Web Host

A local adopted stylesheet adds responsive appointment and booking layouts without the default app-shell stylesheet. It uses no extra routes and keeps Content Security Policy unchanged. The labelled navigation shows the current screen and count of readable bookings. The slot table compares provider, local appointment window and all-inclusive price. Review and booking pages expose structured records; the booking page shows only recorded dated actions for that booking. The register shows provider, appointment time and status. The Core-derived manageable flag gates actions on both the details and management views.

See the [App README](../README.md) for setup and the [evidence index](../evidence/README.md) for the real Chromium run. The Web Host uses a bound Agent MCP connection over the same Core data. Scenario events, seed import and reset stay on the separate Infra interface. Nothing is sent to a provider; this UI has no real booking, payment or chat.
