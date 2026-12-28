# n8n-nodes-stayapi

This is an n8n community node. It lets you use [StayAPI](https://stayapi.com) in your n8n workflows.

StayAPI is a REST API for hotel and vacation-rental data: search results, live prices, property details and guest reviews from Booking.com, TripAdvisor, Google, Airbnb and more, plus a meta search that finds a hotel's pages across booking sites.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation) · [Operations](#operations) · [Credentials](#credentials) · [Compatibility](#compatibility) · [Usage](#usage) · [Example workflows](#example-workflows) · [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation and install `n8n-nodes-stayapi`.

## Operations

| Resource | Operation | StayAPI endpoint |
| --- | --- | --- |
| Booking.com | Look Up Destination | `GET /v1/booking/destinations/lookup` |
| Booking.com | Search Hotels | `GET /v1/booking/search` |
| Booking.com | Get Hotel Details | `GET /v2/booking/hotel/details` |
| Booking.com | Get Hotel Prices | `GET /v1/booking/hotel/prices` |
| Booking.com | Get Hotel Reviews | `GET /v1/booking/hotel/reviews` |
| TripAdvisor | Get Hotel Details | `GET /v1/tripadvisor/hotel/details/{location_id}` |
| TripAdvisor | Get Hotel Prices | `GET /v1/tripadvisor/hotel/prices/{location_id}` |
| TripAdvisor | Get Hotel Reviews | `GET /v1/tripadvisor/hotel/reviews/{location_id}` |
| Google Review | Search and Get Reviews | `GET /v1/google_reviews/search-and-review` |
| Google Review | Get Reviews | `GET /v1/google_reviews/reviews` |
| Airbnb | Search Listings | `GET /v1/airbnb/search` |
| Airbnb | Get Listing Details | `GET /v1/airbnb/listing/{listing_id}/details` |
| Airbnb | Get Listing Reviews | `GET /v1/airbnb/listing/reviews/{listing_id}` |
| Meta Search | Find Hotel Links | `GET /v1/meta/search` |
| Meta Search | Match Hotel | `GET /v1/meta/match` |

Each operation returns the endpoint's JSON response as one item. Use a **Split Out** node to turn a list such as `reviews` or `data.hotels` into one item per entry. Optional inputs live under **Options** and are sent only when you add them. Field details are in the [StayAPI docs](https://stayapi.com/docs).

Every operation is also available as an **AI Agent tool** (see [Usage](#usage)).

## Credentials

1. Sign up at [stayapi.com](https://stayapi.com) and copy your API key from your [dashboard](https://stayapi.com/user).
2. In n8n, create a **StayAPI API** credential and paste the key into **API Key**.

The node sends the key in the `x-api-key` header. The credential test calls `GET /v1/account/usage`, which doesn't use a credit. Every other operation uses credits from your StayAPI plan.

## Compatibility

Tested with n8n 2.49.9. The node is declarative, has no runtime dependencies and needs no environment variables or file access.

## Usage

- **IDs.** Booking.com hotel IDs come from Search Hotels; destination IDs from Look Up Destination. A TripAdvisor location ID is the number after `-d` in a TripAdvisor hotel URL, and an Airbnb listing ID is the number after `/rooms/`. Meta Search > Find Hotel Links returns a hotel's Booking.com, TripAdvisor and other URLs from its name.
- **Dates** are `YYYY-MM-DD` strings. For a date 30 days ahead, use the expression `{{ $today.plus({ days: 30 }).toFormat('yyyy-MM-dd') }}`.
- **Errors.** Invalid input (for example a past date) and unknown IDs fail the node with StayAPI's error title and detail, plus a correlation ID to quote to support. To keep the workflow running, set the node's **On Error** setting to **Continue**.
- **AI Agent.** Add **StayAPI Tool** to an AI Agent node and pick the resource and operation. On fields the model should fill (for example the hotel name or dates), use **Let the model define this parameter**. Add one tool per operation the agent should be able to call.

## Example workflows

### 1. Rate alert to Slack

Get a Slack message when a hotel's price for a stay drops below your target.

1. **Schedule Trigger**: every day at 08:00.
2. **StayAPI**: Resource **Booking.com**, Operation **Get Hotel Prices**.
   - Hotel ID: `1331780`
   - Check-In Date: `{{ $today.plus({ days: 30 }).toFormat('yyyy-MM-dd') }}`
   - Check-Out Date: `{{ $today.plus({ days: 32 }).toFormat('yyyy-MM-dd') }}`
   - Options > Currency: `EUR`
3. **If**: Number condition `{{ $json.data.pricing_summary.total_price_value }}` **is less than** `300`.
4. **Slack** (true branch), Send Message:
   `{{ $json.data.hotel.name }} is {{ $json.data.pricing_summary.total_price }} for {{ $json.data.search_params.check_in }} to {{ $json.data.search_params.check_out }}`

A sold-out stay returns `data.is_soldout: true` and no price, so the If node's false branch takes it.

### 2. Reviews to Google Sheets

Collect new TripAdvisor reviews of a hotel in a spreadsheet every day.

1. **Schedule Trigger**: every day.
2. **StayAPI**: Resource **TripAdvisor**, Operation **Get Hotel Reviews**.
   - Location ID: `305165`
   - Options > Per Page: `20`
3. **Split Out**: Fields To Split Out `reviews`.
4. **Google Sheets**, Append or Update Row, with **id** as the column to match on so each review is added once:
   - id: `{{ $json.id }}`
   - date: `{{ $json.published_date }}`
   - rating: `{{ $json.rating }}`
   - title: `{{ $json.title }}`
   - text: `{{ $json.text }}`
   - author: `{{ $json.user.display_name }}`

The same pattern works for Booking.com (Get Hotel Reviews with Options > Sort **Newest First**), Google (Search and Get Reviews) and Airbnb (Get Listing Reviews with Options > Sort By **Most Recent**).

### 3. Lead enrichment

Enrich a sheet of hotel leads (columns `name` and `city`) with their booking-site links and Google rating.

1. **Google Sheets**: Get Row(s) from your leads sheet.
2. **StayAPI**: Resource **Meta Search**, Operation **Find Hotel Links**.
   - Hotel Name: `{{ $json.name }}`
   - Options > Location: `{{ $json.city }}`
3. **StayAPI**: Resource **Google Review**, Operation **Search and Get Reviews**.
   - Query: `{{ $('Google Sheets').item.json.name }} {{ $('Google Sheets').item.json.city }}`
4. **Google Sheets**: Update Row, matching on `name`:
   - name: `{{ $('Google Sheets').item.json.name }}`
   - booking_url: `{{ $('Find Hotel Links').item.json.links.booking_com }}`
   - tripadvisor_url: `{{ $('Find Hotel Links').item.json.links.tripadvisor }}`
   - website: `{{ $('Find Hotel Links').item.json.links.official_website }}`
   - google_rating: `{{ $json.average_rating }}`
   - google_reviews: `{{ $json.total_reviews }}`

Rename the nodes in steps 1 and 2 to `Google Sheets` and `Find Hotel Links`, or change the expressions to your node names. To add a CRM instead of a sheet, swap the last node for your CRM's update operation.

## Resources

- [StayAPI documentation](https://stayapi.com/docs)
- [StayAPI authentication](https://stayapi.com/docs/authentication)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Source code and issues](https://github.com/stayapi/n8n-nodes-stayapi)

## Version history

- 0.1.0: first release with 15 operations across Booking.com, TripAdvisor, Google reviews, Airbnb and Meta Search.
