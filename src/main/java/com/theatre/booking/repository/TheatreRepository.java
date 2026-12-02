package com.theatre.booking.repository;

import com.theatre.booking.entity.TheatreBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface TheatreRepository extends JpaRepository<TheatreBooking, Integer> {

    List<TheatreBooking> findByShowDate(LocalDate showDate);

    List<TheatreBooking> findByMovieNameIgnoreCase(String movieName);

    List<TheatreBooking> findByCustomerNameIgnoreCase(String customerName);

    /** All bookings of one particular show (used to find taken seats). */
    List<TheatreBooking> findByCityAndTheatreNameAndMovieNameAndShowDateAndShowTime(
            String city, String theatreName, String movieName, LocalDate showDate, String showTime);
}
