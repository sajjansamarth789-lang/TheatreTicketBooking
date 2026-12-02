package com.theatre.booking.config;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Fixed business data. The ticket price lives ONLY here (server side),
 * so a user can never change it from the browser.
 */
public final class Catalog {

    private Catalog() {}

    /** Fixed price of ONE seat in rupees. */
    public static final BigDecimal UNIT_PRICE = new BigDecimal("250.00");

    /** Only four shows per day. */
    public static final List<String> SHOW_TIMES =
            List.of("09:30 AM", "01:00 PM", "06:00 PM", "09:30 PM");

    public static final List<String> MOVIES = List.of(
            "Ramayana", "OM", "OG", "Jailer 2",
            "Hanuman Ansh", "Shankarabharanna", "Lakshmiputhra", "Scene");

    /** Seat layout: rows A-H, 12 seats in each row. */
    public static final List<String> ROWS = List.of("A", "B", "C", "D", "E", "F", "G", "H");
    public static final int SEATS_PER_ROW = 12;
    public static final int MAX_SEATS_PER_BOOKING = 10;

    /** Karnataka only: city -> theatres. */
    public static final Map<String, List<String>> CITIES = new LinkedHashMap<>();

    static {
        CITIES.put("Bengaluru", List.of("PVR Orion Mall, Rajajinagar", "INOX Garuda Mall, Magrath Road",
                "Cinepolis Nexus Mall, Koramangala", "Sandhya Theatre, Kempegowda Road"));
        CITIES.put("Mysuru", List.of("DRC Cinemas, Mysuru", "INOX Forum Centre City, Mysuru", "Sterling Cinema, Mysuru"));
        CITIES.put("Mangaluru", List.of("Bharath Cinemas, Bunts Hostel Road", "Cinepolis Forum Fiza, Mangaluru"));
        CITIES.put("Hubballi", List.of("Urvashi Theatre, Hubballi", "PVR Fun Cinemas, Hubballi"));
        CITIES.put("Belagavi", List.of("INOX Belagavi", "Sandeep Cinemas, Belagavi"));
        CITIES.put("Kalaburagi", List.of("Cinepolis Kalaburagi", "Swapna Theatre, Kalaburagi"));
        CITIES.put("Ballari", List.of("Raghavendra Cinemas, Ballari", "Rajkamal Theatre, Ballari"));
        CITIES.put("Davanagere", List.of("Anand Theatre, Davanagere", "Bapuji Cinema, Davanagere"));
        CITIES.put("Shivamogga", List.of("Mallikarjuna Theatre, Shivamogga", "Sri Ganesha Cinemas, Shivamogga"));
        CITIES.put("Udupi", List.of("Ajjarkad Cinemas, Udupi", "Kalpana Theatre, Udupi"));
    }
}
