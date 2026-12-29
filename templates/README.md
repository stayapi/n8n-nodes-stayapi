# StayAPI n8n workflow templates

Four workflows for hotel managers and short-term rental hosts. They are not yet published on n8n.

| Order | File | Template title |
| --- | --- | --- |
| 1 | `02-hotel-reviews-to-google-sheets.json` | Sync Booking.com, Tripadvisor & Google Hotels reviews to Google Sheets with StayAPI |
| 2 | `01-daily-hotel-price-alerts.json` | Monitor competitor hotel prices on Booking.com with daily Slack alerts (StayAPI) |
| 3 | `03-airbnb-availability-and-rates.json` | Track daily Airbnb availability and nightly rates in Google Sheets with StayAPI |
| 4 | `04-weekly-hotel-reputation-report.json` | Send weekly hotel review and reputation reports across Booking.com, Tripadvisor & Google Hotels via Gmail |

An unverified n8n creator account can have one template under review at a time, so submit them in this order.

## StayAPI node

Templates 1, 2 and 4 call StayAPI through the verified community node package `n8n-nodes-stayapi` (node type `n8n-nodes-stayapi.stayapi`, tested with version `0.1.2` on n8n 2.50.20). The node is available on n8n Cloud and on self-hosted n8n. Self-hosted users install `n8n-nodes-stayapi` as described in the [community node installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

| Template | StayAPI nodes | Operation |
| --- | --- | --- |
| 02 hotel reviews to Google Sheets | Get Booking.com reviews, Get TripAdvisor reviews, Get Google reviews | Booking.com > Get Hotel Reviews, TripAdvisor > Get Hotel Reviews, Google Review > Search and Get Reviews |
| 01 daily hotel price alerts | Get Booking.com prices | Booking.com > Get Hotel Prices |
| 04 weekly reputation report | Get Booking.com reviews, Get TripAdvisor reviews, Get Google reviews | Same as template 02 |
| 03 Airbnb availability and rates | none | Uses the built-in HTTP Request node (see below) |

Template 03 calls `GET /v1/airbnb/listing/{listing_id}/calendar` and `GET /v1/airbnb/listing/{listing_id}/pricing`. Version 0.1.2 of `n8n-nodes-stayapi` covers Airbnb search, listing details and listing reviews, but not the calendar or pricing endpoints, so that template keeps the HTTP Request node with a Header Auth credential (Name `x-api-key`, Value your StayAPI key).

In templates 02 and 04, **Route by review source** sends each prepared request to the StayAPI node for its platform, and **Get recent reviews** (Merge, Append) combines the responses in the original order.

## Import and setup

Import a JSON file into n8n from the workflow menu. Each workflow includes setup instructions in its **Overview** note.

For templates 1, 2 and 4, create a **StayAPI API** credential and paste your StayAPI key into **API Key**. Select it in every StayAPI node. Replace the placeholders in **Settings**, connect Google Sheets, Slack or Gmail, and run the workflow manually before activating it. The weekly report sends an email on manual runs too.

The CSV files contain the header rows for the two spreadsheet tabs.

## Verification

On 29 December 2026 all four workflows were executed in n8n 2.50.20 with `n8n-nodes-stayapi` 0.1.2 and live StayAPI data, starting from the manual trigger with the schedule trigger disabled in the test copies. Template 02 was also run with only Booking.com configured, and template 04 with an invalid TripAdvisor ID, which the report marked as unavailable. Slack, Google Sheets and Gmail were replaced by test nodes, so delivery to those services has not been tested. `test-offline.js` covers repeated data, unavailable properties, failed requests and review formatting.

Before submitting to n8n, test with the real destination accounts and add a screenshot of the workflow canvas. n8n asks for a workflow image when a template uses community nodes.
