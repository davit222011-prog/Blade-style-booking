const WORK_HOURS = [
  "10:00", "11:00", "12:00", "13:00",
  "14:00", "15:00", "16:00", "17:00"
];

const STORAGE_KEY = "booking_mvp_data";

const form = document.getElementById("bookingForm");
const serviceInput = document.getElementById("service");
const dateInput = document.getElementById("date");
const selectedDateLabel = document.getElementById("selectedDateLabel");
const timeSlotsEl = document.getElementById("timeSlots");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const messageEl = document.getElementById("message");
const bookingsListEl = document.getElementById("bookingsList");
const serviceCards = document.querySelectorAll(".service-card");

let selectedTime = null;

// საწყის თარიღად დღევანდელი დღე
const today = new Date().toISOString().split("T")[0];
dateInput.value = today;
dateInput.min = today;

function updateDateLabel() {
  if (!dateInput.value) return;
  const [year, month, day] = dateInput.value.split("-");
  selectedDateLabel.textContent = `არჩეული თარიღი: ${day}.${month}.${year}`;
}

function getBookings() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function renderTimeSlots() {
  const chosenDate = dateInput.value;
  const bookings = getBookings();
  const bookedTimes = bookings
    .filter((b) => b.date === chosenDate)
    .map((b) => b.time);

  timeSlotsEl.innerHTML = "";

  WORK_HOURS.forEach((time) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = time;
    btn.className = "slot-btn";

    if (bookedTimes.includes(time)) {
      btn.disabled = true;
      if (selectedTime === time) selectedTime = null;
    }

    if (selectedTime === time) {
      btn.classList.add("active");
    }

    btn.addEventListener("click", () => {
      selectedTime = time;
      renderTimeSlots();
    });

    timeSlotsEl.appendChild(btn);
  });
}

function renderBookings() {
  const bookings = getBookings();
  bookingsListEl.innerHTML = "";

  if (bookings.length === 0) {
    bookingsListEl.innerHTML = `<p style="color:#94a3b8;font-size:0.9rem;">ჯავშნები ჯერ არ არის.</p>`;
    return;
  }

  bookings.forEach((b) => {
    const [year, month, day] = b.date.split("-");
    const item = document.createElement("div");
    item.className = "booking-item";

    item.innerHTML = `
      <div class="booking-info">
        <strong>${b.service} — ${day}.${month}.${year} / ${b.time}</strong>
        <span>${b.name} • ${b.phone}</span>
      </div>
      <button class="btn-cancel" type="button">გაუქმება</button>
    `;

    item.querySelector(".btn-cancel").addEventListener("click", () => {
      cancelBooking(b.id);
    });

    bookingsListEl.appendChild(item);
  });
}

function cancelBooking(id) {
  const updated = getBookings().filter((b) => b.id !== id);
  saveBookings(updated);
  renderTimeSlots();
  renderBookings();
  showMessage("ჯავშანი გაუქმებულია.", "ok");
}

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
}

// სერვისის ბარათზე დაჭერა
serviceCards.forEach((card) => {
  card.addEventListener("click", () => {
    const chosenService = card.getAttribute("data-service");
    serviceInput.value = chosenService;
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
  });
});

dateInput.addEventListener("change", () => {
  selectedTime = null;
  updateDateLabel();
  renderTimeSlots();
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!selectedTime) {
    showMessage("გთხოვ, აირჩიე თავისუფალი საათი.", "err");
    return;
  }

  const cleanPhone = phoneInput.value.replace(/\D/g, "");
  if (cleanPhone.length < 9) {
    showMessage("გთხოვ, შეიყვანე სწორი ტელეფონის ნომერი (მინ. 9 ციფრი).", "err");
    return;
  }

  const bookings = getBookings();
  const isTaken = bookings.some(
    (b) => b.date === dateInput.value && b.time === selectedTime
  );

  if (isTaken) {
    showMessage("ეს დრო უკვე დაკავებულია.", "err");
    renderTimeSlots();
    return;
  }

  const newBooking = {
    id: Date.now(),
    service: serviceInput.value,
    date: dateInput.value,
    time: selectedTime,
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim()
  };

  bookings.push(newBooking);
  saveBookings(bookings);

  selectedTime = null;
  nameInput.value = "";
  phoneInput.value = "";

  renderTimeSlots();
  renderBookings();
  showMessage("ჯავშანი წარმატებით შეიქმნა!", "ok");
});

updateDateLabel();
renderTimeSlots();
renderBookings();