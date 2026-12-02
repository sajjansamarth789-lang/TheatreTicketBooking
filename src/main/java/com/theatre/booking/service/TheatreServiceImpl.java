package com.theatre.booking.service;

import com.theatre.booking.config.Catalog;
import com.theatre.booking.dto.TheatreBookingDTO;
import com.theatre.booking.entity.TheatreBooking;
import com.theatre.booking.exception.BadRequestException;
import com.theatre.booking.exception.ResourceNotFoundException;
import com.theatre.booking.exception.SeatConflictException;
import com.theatre.booking.repository.TheatreRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class TheatreServiceImpl implements TheatreService {

    private static final Pattern SEAT_PATTERN = Pattern.compile("^[A-Z][0-9]{1,2}$");
    /** Serialises seat booking so two people cannot grab the same seat at the same moment. */
    private static final Object SEAT_LOCK = new Object();

    private final TheatreRepository repository;

    public TheatreServiceImpl(TheatreRepository repository) {
        this.repository = repository;
    }

    // ---------------- CRUD ----------------

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {
        synchronized (SEAT_LOCK) {
            List<String> seats = validate(dto, null);
            TheatreBooking entity = new TheatreBooking();
            copyToEntity(dto, seats, entity);
            return toDto(repository.save(entity));
        }
    }

    @Override
    public List<TheatreBookingDTO> getAllBookings() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "bookingId"))
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public TheatreBookingDTO getBookingById(Integer id) {
        return toDto(find(id));
    }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        synchronized (SEAT_LOCK) {
            TheatreBooking entity = find(id);
            List<String> seats = validate(dto, id);
            copyToEntity(dto, seats, entity);
            return toDto(repository.save(entity));
        }
    }

    @Override
    public void cancelBooking(Integer id) {
        repository.delete(find(id));
    }

    // ---------------- Reports ----------------

    @Override
    public List<TheatreBookingDTO> reportByDate(LocalDate showDate) {
        return repository.findByShowDate(showDate).stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public List<TheatreBookingDTO> reportByMovie(String movieName) {
        return repository.findByMovieNameIgnoreCase(movieName.trim()).stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public List<TheatreBookingDTO> reportByCustomer(String customerName) {
        return repository.findByCustomerNameIgnoreCase(customerName.trim()).stream().map(this::toDto).collect(Collectors.toList());
    }

    // ---------------- Seats & config ----------------

    @Override
    public List<String> getBookedSeats(String city, String theatreName, String movieName,
                                       LocalDate showDate, String showTime, Integer excludeBookingId) {
        return repository
                .findByCityAndTheatreNameAndMovieNameAndShowDateAndShowTime(city, theatreName, movieName, showDate, showTime)
                .stream()
                .filter(b -> excludeBookingId == null || !b.getBookingId().equals(excludeBookingId))
                .flatMap(b -> Arrays.stream(b.getSeatNumbers().split(",")))
                .sorted()
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getConfig() {
        Map<String, Object> cfg = new LinkedHashMap<>();
        cfg.put("unitPrice", Catalog.UNIT_PRICE);
        cfg.put("showTimes", Catalog.SHOW_TIMES);
        cfg.put("movies", Catalog.MOVIES);
        cfg.put("cities", Catalog.CITIES);
        cfg.put("rows", Catalog.ROWS);
        cfg.put("seatsPerRow", Catalog.SEATS_PER_ROW);
        cfg.put("maxSeatsPerBooking", Catalog.MAX_SEATS_PER_BOOKING);
        return cfg;
    }

    // ---------------- Helpers ----------------

    private TheatreBooking find(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking with ID " + id + " was not found"));
    }

    private static boolean validSeat(String s) {
        if (!SEAT_PATTERN.matcher(s).matches()) return false;
        if (!Catalog.ROWS.contains(s.substring(0, 1))) return false;
        int n = Integer.parseInt(s.substring(1));
        return n >= 1 && n <= Catalog.SEATS_PER_ROW;
    }

    /** Business validation. Returns the cleaned, sorted seat list. */
    private List<String> validate(TheatreBookingDTO dto, Integer excludeId) {
        List<String> theatres = Catalog.CITIES.get(dto.getCity());
        if (theatres == null) {
            throw new BadRequestException("Bookings are available only in Karnataka cities. Unknown city: " + dto.getCity());
        }
        if (!theatres.contains(dto.getTheatreName())) {
            throw new BadRequestException("Theatre '" + dto.getTheatreName() + "' is not available in " + dto.getCity());
        }
        if (!Catalog.MOVIES.contains(dto.getMovieName())) {
            throw new BadRequestException("Movie '" + dto.getMovieName() + "' is not running");
        }
        if (!Catalog.SHOW_TIMES.contains(dto.getShowTime())) {
            throw new BadRequestException("Invalid show time. Choose one of: " + String.join(", ", Catalog.SHOW_TIMES));
        }
        if (dto.getShowDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Show date cannot be in the past");
        }

        List<String> cleaned = dto.getSeats().stream()
                .map(s -> s == null ? "" : s.trim().toUpperCase())
                .distinct()
                .collect(Collectors.toList());
        if (cleaned.isEmpty()) throw new BadRequestException("Seats booked must be greater than 0");
        if (cleaned.size() > Catalog.MAX_SEATS_PER_BOOKING) {
            throw new BadRequestException("You can book at most " + Catalog.MAX_SEATS_PER_BOOKING + " seats at a time");
        }
        for (String s : cleaned) {
            if (!validSeat(s)) throw new BadRequestException("Invalid seat number: " + s);
        }
        List<String> seats = new ArrayList<>(cleaned);
        seats.sort(Comparator.comparing((String s) -> s.charAt(0)).thenComparingInt(s -> Integer.parseInt(s.substring(1))));

        Set<String> taken = new HashSet<>(getBookedSeats(dto.getCity(), dto.getTheatreName(), dto.getMovieName(),
                dto.getShowDate(), dto.getShowTime(), excludeId));
        List<String> clash = seats.stream().filter(taken::contains).collect(Collectors.toList());
        if (!clash.isEmpty()) {
            throw new SeatConflictException("Seat(s) " + String.join(", ", clash)
                    + " already booked for this show. Please choose other seats.");
        }
        return seats;
    }

    private void copyToEntity(TheatreBookingDTO dto, List<String> seats, TheatreBooking e) {
        e.setCustomerName(dto.getCustomerName().trim());
        e.setCity(dto.getCity());
        e.setTheatreName(dto.getTheatreName());
        e.setMovieName(dto.getMovieName());
        e.setShowDate(dto.getShowDate());
        e.setShowTime(dto.getShowTime());
        e.setSeatNumbers(String.join(",", seats));
        e.setSeatsBooked(seats.size());
        // TotalAmount = SeatsBooked x UnitPrice  (price is fixed on the server)
        e.setTotalAmount(Catalog.UNIT_PRICE.multiply(BigDecimal.valueOf(seats.size())));
    }

    private TheatreBookingDTO toDto(TheatreBooking e) {
        TheatreBookingDTO d = new TheatreBookingDTO();
        d.setBookingId(e.getBookingId());
        d.setCustomerName(e.getCustomerName());
        d.setCity(e.getCity());
        d.setTheatreName(e.getTheatreName());
        d.setMovieName(e.getMovieName());
        d.setShowDate(e.getShowDate());
        d.setShowTime(e.getShowTime());
        d.setSeats(new ArrayList<>(Arrays.asList(e.getSeatNumbers().split(","))));
        d.setSeatsBooked(e.getSeatsBooked());
        d.setTotalAmount(e.getTotalAmount());
        return d;
    }
}
