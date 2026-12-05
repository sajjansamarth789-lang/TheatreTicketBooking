# MovieHub – Theatre Ticket Booking System

A web-based Theatre Ticket Booking System developed using **Java, Spring Boot, MySQL, HTML, CSS, JavaScript and Bootstrap**.

MovieHub allows users to explore movies, select theatres and showtimes, choose seats, book tickets and manage their bookings. It also provides booking reports and dashboard information.

## 1. Key Features

- Interactive dashboard displaying booking statistics and recent bookings.
- Browse available movies and theatres.
- Select a city, theatre, movie, date and showtime.
- Interactive seat selection.
- Book up to 10 seats in a single booking.
- Fixed ticket price of ₹250 per seat.
- Automatic calculation of total booking amount.
- View, update and cancel bookings.
- Prevent duplicate seat bookings for the same theatre, movie, date and show.
- Generate reports by date, movie and customer.
- Display available configuration and already-booked seats.

## 2. Technologies Used

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| UI Framework | Bootstrap |
| Backend | Java 17, Spring Boot 3.2.5 |
| Database | MySQL 8 |
| ORM | Spring Data JPA / Hibernate |
| Build Tool | Maven |
| IDE | Eclipse |
| Deployment | Railway |
| Version Control | Git and GitHub |

## 3. Project Architecture

The application follows a layered architecture:

1. **Presentation Layer:** `TheatreController`
2. **Business Layer:** `TheatreService`, `TheatreServiceImpl`
3. **Persistence Layer:** `TheatreRepository`
4. **Entity Layer:** `TheatreBooking`
5. **Database Layer:** MySQL – `theatre_db`

## 4. Database Setup

### Prerequisites

- JDK 17 or later
- MySQL 8
- Eclipse IDE for Enterprise Java and Web Developers, or Spring Tools support
- Maven

### Create the Database

Start MySQL and execute:

```sql
CREATE DATABASE theatre_db;
```

The application is configured to create the required table automatically when the JPA schema-generation settings are enabled.

### Configure Environment Variables

For local development, configure these environment variables:

| Variable | Description | Example |
|---|---|---|
| `DB_URL` | MySQL connection URL | `jdbc:mysql://localhost:3306/theatre_db` |
| `DB_USERNAME` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | Your local MySQL password |

**Security:** Do not upload actual database passwords, API keys or other secrets to GitHub.

Configure the application to read these variables from `application.properties` or your existing Spring Boot configuration.

## 5. How to Run the Project Locally

1. Install JDK 17 or later and MySQL 8.
2. Clone the repository:

```bash
git clone https://github.com/sajjansamarth789-lang/TheatreTicketBooking.git
```

3. Open Eclipse.
4. Select **File → Import → Maven → Existing Maven Projects**.
5. Select the cloned project folder and click **Finish**.
6. Configure `DB_URL`, `DB_USERNAME` and `DB_PASSWORD`.
7. Make sure MySQL is running.
8. Locate `TheatreBookingApplication.java`.
9. Right-click and select **Run As → Java Application** or **Spring Boot App**.
10. Open the application in your browser:

```text
http://localhost:8080
```

Internet access may be required for Bootstrap and Google Fonts loaded through external CDNs.

## 6. Built-in Booking Rules and Validations

- Ticket price is fixed at ₹250 per seat on the server.
- Four showtimes are available daily:
  - 09:30 AM
  - 01:00 PM
  - 06:00 PM
  - 09:30 PM
- Maximum 10 seats per booking.
- Seat layout: A1 to H12.
- Cities are limited to Karnataka:
  Bengaluru, Mysuru, Mangaluru, Hubballi, Belagavi, Kalaburagi, Ballari, Davanagere, Shivamogga and Udupi.
- Available movies include Ramayana, OM, OG, Jailer 2, Hanuman Ansh, Shankarabharanna, Lakshmiputhra and Scene.
- Already-booked seats cannot be booked again for the same theatre, movie, date and showtime.
- Duplicate booking conflicts return HTTP 409.
- Total amount is calculated by the server:

```text
Total Amount = Number of Seats × ₹250
```

## 7. REST API Endpoints

**Base URL:** `/api/v1/theatre-bookings`

| Operation | HTTP Method | Endpoint | Expected Status |
|---|---|---|---|
| Add booking | POST | `/api/v1/theatre-bookings` | 201 |
| Display all bookings | GET | `/api/v1/theatre-bookings` | 200 |
| Get booking by ID | GET | `/api/v1/theatre-bookings/{id}` | 200 / 404 |
| Update booking | PUT | `/api/v1/theatre-bookings/{id}` | 200 / 400 / 404 / 409 |
| Cancel booking | DELETE | `/api/v1/theatre-bookings/{id}` | 204 / 404 |
| Date report | GET | `/reports/date?showDate=2026-12-05` | 200 |
| Movie report | GET | `/reports/movie?movieName=OG` | 200 |
| Customer report | GET | `/reports/customer?customerName=Ananya` | 200 |
| Configuration | GET | `/config` | 200 |
| Taken seats | GET | `/seats?city=&theatreName=&movieName=&showDate=&showTime=` | 200 |

### Sample Booking Request

**POST** `/api/v1/theatre-bookings`

```json
{
  "customerName": "Ananya Rao",
  "city": "Bengaluru",
  "theatreName": "PVR Orion Mall, Rajajinagar",
  "movieName": "Jailer 2",
  "showDate": "2026-12-05",
  "showTime": "06:00 PM",
  "seats": ["D5", "D6"]
}
```

The `seatsBooked` and `totalAmount` values are calculated by the server.

## 8. Live Demo

**Deployed Application:**  
https://theatreticketbooking-production-c56a5c66.up.railway.app/

**GitHub Repository:**  
https://github.com/sajjansamarth789-lang/TheatreTicketBooking

**Deployment Platform:** Railway

 ## 9. Screenshots

### Dashboard
![Dashboard](https://raw.githubusercontent.com/sajjansamarth789-lang/TheatreTicketBooking/master/dashboard.png)

### Movies
![Movies](https://raw.githubusercontent.com/sajjansamarth789-lang/TheatreTicketBooking/master/movies.png)

### Showtimes
![Showtimes](https://raw.githubusercontent.com/sajjansamarth789-lang/TheatreTicketBooking/master/showtimes.png)

### Seat Selection and Booking
![Booking](https://raw.githubusercontent.com/sajjansamarth789-lang/TheatreTicketBooking/master/booking.png)

### Booking Management
![Bookings](https://raw.githubusercontent.com/sajjansamarth789-lang/TheatreTicketBooking/master/bookings.png)

### Reports
![Reports](https://raw.githubusercontent.com/sajjansamarth789-lang/TheatreTicketBooking/master/reports.png)

## 10. Project Resources

- Frontend images and posters: `src/main/resources/static/img`
- Application configuration: `src/main/resources/application.properties`
- Maven configuration: `pom.xml`

## 11. Author Details

**Name:** SAMARTH T SAJJAN
**USN / Roll Number:** 4AL24CS172

---

*MovieHub – Theatre Ticket Booking System | Academic Project*
