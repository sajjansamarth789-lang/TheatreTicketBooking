package com.theatre.booking.service;

import com.theatre.booking.dto.TheatreBookingDTO;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface TheatreService {
    TheatreBookingDTO addBooking(TheatreBookingDTO dto);
    List<TheatreBookingDTO> getAllBookings();
    TheatreBookingDTO getBookingById(Integer id);
    TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto);
    void cancelBooking(Integer id);

    List<TheatreBookingDTO> reportByDate(LocalDate showDate);
    List<TheatreBookingDTO> reportByMovie(String movieName);
    List<TheatreBookingDTO> reportByCustomer(String customerName);

    /** Seats already taken for one show (optionally ignoring one booking while editing). */
    List<String> getBookedSeats(String city, String theatreName, String movieName,
                                LocalDate showDate, String showTime, Integer excludeBookingId);

    Map<String, Object> getConfig();
}
