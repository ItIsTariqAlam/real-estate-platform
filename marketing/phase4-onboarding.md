# Phase 4: Pitching, Demonstration & Closing

## 1. Ten-Minute Demonstration Playbook

The purpose of the demonstration is to show potential business partners how the platform works and explain the benefits of advertising through it.

| Time | Demonstration Activity |
|---|---|
| Minutes 1–2 | Introduce the platform and explain how it helps connect Southern California homebuyers with local real estate professionals and service providers. |
| Minutes 3–5 | Demonstrate the property-search interface, listing cards, search filters, and individual property detail pages. |
| Minutes 6–8 | Show available advertising placements and explain how sponsors can reach potential homebuyers while they browse properties. |
| Minutes 9–10 | Present available pricing packages, introductory offers, subscription options, and the proposed start date. |

The demonstration will conclude with an opportunity for the potential partner to ask questions and select an advertising package.

## 2. Platform Demonstration Features

The demonstration will focus on the following features:

- Property search and filtering.
- Property listing cards.
- Individual property detail pages.
- Sponsor banner placement.
- Direct communication between buyers and real estate agents.
- Responsive interface for mobile devices.

The goal is to demonstrate a clean and accessible property-search experience while showing potential partners where their businesses and advertisements can appear.

## 3. Partner Onboarding Checklist

Once a partner agrees to participate, the following steps will be completed:

1. Confirm the selected advertising package and monthly pricing.
2. Create or send a Stripe subscription checkout or payment link.
3. Collect the company's square SVG or PNG logo (minimum 200 × 200 pixels).
4. Collect advertising headline copy (maximum 65 characters).
5. Collect the external advertising URL with UTM tracking parameters.
6. Confirm the sponsor's target placement and service area.
7. Create the sponsor record in the platform database.
8. Verify the advertising placement and test the destination link.
9. Confirm that the subscription and campaign dates are correct.
10. Send a confirmation email containing a screenshot and the live placement URL.

## 4. Payment Processing Through Stripe

Stripe will be used to handle recurring monthly subscription payments for advertising partners.

The proposed payment process is:

1. The partner selects an advertising package.
2. The partner receives a Stripe Checkout link.
3. The partner enters their payment information securely through Stripe.
4. Stripe processes the payment and confirms the subscription.
5. The platform records the partner's subscription status.
6. The advertising campaign is activated after payment confirmation and approval.

This process provides a convenient payment experience while allowing the platform to manage recurring subscriptions.

## 5. Database Integration

Sponsor information will be stored in the platform's database.

The existing database initialization file is:

`server/db/init.sql`

The sponsor records should include:

- Sponsor ID.
- Company name.
- Sponsor category.
- Logo URL.
- Advertising headline.
- Destination URL.
- Requested advertising placement.
- Target ZIP code or service area.
- Approval status.
- Subscription status.
- Campaign start date.
- Campaign end date.

Sponsor information can be added through the database or an administrative endpoint, depending on the platform's implementation.

The platform will use these records to determine which approved advertisements are eligible to appear in the appropriate placements.

## 6. Customer Experience

The onboarding process is designed to be straightforward and convenient.

After payment and approval, partners will receive confirmation that their advertising placement has been activated.

They will also receive:

- Confirmation of their selected advertising package.
- Subscription and billing information.
- Their advertising placement URL.
- A screenshot showing their advertisement.
- Information about monthly performance reports.

The goal is to make onboarding simple while providing partners with a clear understanding of their advertising campaign.

## Conclusion

The demonstration and onboarding process provides potential partners with a clear understanding of the platform's advertising opportunities, pricing, and customer benefits.

By combining a short product demonstration, convenient payment processing, and a structured onboarding checklist, the platform can create a consistent process for attracting and retaining advertising partners.