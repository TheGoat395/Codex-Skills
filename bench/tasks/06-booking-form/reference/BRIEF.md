# Halden Clay Studio — class booking

Halden runs two-hour wheel-throwing classes for beginners. Today people book by email, and the studio loses bookings in the back-and-forth. We want a booking flow on the website.

## Who books

Mostly people on their phones, often between other things. If they get interrupted or the page reloads, they should not have to start over.

## The flow

1. **Class:** Class date, Session (Morning 10:00 or Evening 18:30), People (1 to 4).
   Classes run Tuesday to Saturday. A date in the past or on a Sunday or Monday cannot be booked.
2. **Your details:** First name, Last name, Email, Phone, and a delivery address for posting their fired pieces three weeks later: Street address, City, Postal code, Country (Germany, Austria, Netherlands, Denmark).
3. **Billing:** Billing address. Most people pay from the same address as delivery; they should not have to type it twice.
4. **Review:** Show everything they entered, then **Confirm booking**.

Use the field labels above. Buttons: **Continue** to move forward, **Back** to return, and **Confirm booking** on the last step. There is no payment or backend yet: confirming shows a success message that repeats the date and session.

## Price

€65 per person, paid at the studio. Show the total for the number of people chosen.
