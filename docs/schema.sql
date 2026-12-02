-- Created automatically by Hibernate (ddl-auto=update). Shown here for documentation.
CREATE DATABASE IF NOT EXISTS theatre_db;
USE theatre_db;

CREATE TABLE TheatreBookings (
  BookingID    INT           NOT NULL AUTO_INCREMENT PRIMARY KEY,
  CustomerName VARCHAR(100)  NOT NULL,
  City         VARCHAR(60)   NOT NULL,
  TheatreName  VARCHAR(120)  NOT NULL,
  MovieName    VARCHAR(100)  NOT NULL,
  ShowDate     DATE          NOT NULL,
  ShowTime     VARCHAR(20)   NOT NULL,
  SeatNumbers  VARCHAR(500)  NOT NULL,   -- e.g. 'C5,C6,C7'
  SeatsBooked  INT           NOT NULL,
  TotalAmount  DECIMAL(10,2) NOT NULL
);
