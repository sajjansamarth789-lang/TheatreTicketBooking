# MovieHub - Theatre Ticket Booking (Spring Boot + MySQL + Bootstrap)

## Run in Eclipse
1. Install **JDK 17+** and **MySQL 8** (running on port 3306).
2. Eclipse: **File > Import > Maven > Existing Maven Projects** > select this folder > Finish.
   (Use "Eclipse IDE for Enterprise Java and Web Developers", or install the STS plugin, if Maven is missing.)
3. Open `src/main/resources/application.properties` and set your MySQL `username` / `password`
   (default: root / root). The database `theatre_db` and table `TheatreBookings` are created automatically.
4. Right-click `TheatreBookingApplication.java` > **Run As > Java Application** (or Spring Boot App).
5. Open **http://localhost:8080** in the browser.

Internet is needed once in the browser for Bootstrap and the Google fonts (loaded from CDN).

## Rules built in
* Ticket price is fixed on the server (Rs 250 per seat, `Catalog.UNIT_PRICE`). The UI only shows it; the API ignores any amount sent by the client.
* Four shows per day: 09:30 AM, 01:00 PM, 06:00 PM, 09:30 PM.
* Movies: Ramayana, OM, OG, Jailer 2, Hanuman Ansh, Shankarabharanna, Lakshmiputhra, Scene.
* Cities: Karnataka only (Bengaluru, Mysuru, Mangaluru, Hubballi, Belagavi, Kalaburagi, Ballari, Davanagere, Shivamogga, Udupi), each with theatres.
* Seat map A1-H12 (max 10 seats per booking). Seats already booked for the same theatre + movie + date + show cannot be booked again (HTTP 409).

## REST API (base: /api/v1/theatre-bookings)
| Operation | Method | Path | Status |
|---|---|---|---|
| Add booking | POST | /api/v1/theatre-bookings | 201 |
| Display all | GET | /api/v1/theatre-bookings | 200 |
| Get by id | GET | /api/v1/theatre-bookings/{id} | 200 / 404 |
| Update | PUT | /api/v1/theatre-bookings/{id} | 200 / 400 / 404 / 409 |
| Cancel | DELETE | /api/v1/theatre-bookings/{id} | 204 / 404 |
| Report: date | GET | /reports/date?showDate=2026-12-05 | 200 |
| Report: movie | GET | /reports/movie?movieName=OG | 200 |
| Report: customer | GET | /reports/customer?customerName=Ananya | 200 |
| UI helper: config | GET | /config | 200 |
| UI helper: taken seats | GET | /seats?city=&theatreName=&movieName=&showDate=&showTime= | 200 |

Sample POST body:
```json
{ "customerName":"Ananya Rao", "city":"Bengaluru", "theatreName":"PVR Orion Mall, Rajajinagar",
  "movieName":"Jailer 2", "showDate":"2026-12-05", "showTime":"06:00 PM", "seats":["D5","D6"] }
```
`seatsBooked` and `totalAmount` are calculated by the server (TotalAmount = SeatsBooked x 250).

## Layers
Presentation (`TheatreController`) > Business (`TheatreService`/`TheatreServiceImpl`) > Persistence (`TheatreRepository`, entity `TheatreBooking`) > MySQL table `TheatreBookings`.

## Screens
Dashboard (stats, bookings chart, popular movies, recent bookings) · Movies · Showtimes · Book tickets (city > theatre > movie > date > show > seats) · Bookings (edit / cancel) · Reports.
Images are in `src/main/resources/static/img` (banner, promo and movie posters are SVG files - replace them with your own if you like).
To rename "MovieHub", change the text in `index.html` (title and `.brand-name`).
