import { auth, db } from "./firebaseauth.js";
import {
  collection,
  getDocs,
  query,
  where,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

let selectedDate = "";
let selectedStart = "";
let selectedEnd = "";

// Event listener: Check Availability
document.getElementById("check-btn").addEventListener("click", async () => {
  selectedDate = document.getElementById("date").value;
  selectedStart = document.getElementById("start").value;
  selectedEnd = document.getElementById("end").value;

  if (!selectedDate || !selectedStart || !selectedEnd) {
    alert("Please select date and time.");
    return;
  }

  const roomList = document.getElementById("room-list");
  roomList.innerHTML = "<p>Checking availability...</p>";

  const roomsSnapshot = await getDocs(collection(db, "rooms"));
  const bookingsSnapshot = await getDocs(query(collection(db, "bookings"), where("date", "==", selectedDate)));

  const bookedRooms = new Set();

  bookingsSnapshot.forEach((docSnap) => {
    const data = docSnap.data();
    if (
      (selectedStart < data.endTime && selectedEnd > data.startTime) &&
      (data.status === "pending" || data.status === "approved")
    ) {
      bookedRooms.add(data.room);
    }
  });

  roomList.innerHTML = "";

  roomsSnapshot.forEach((docSnap) => {
    const room = docSnap.data();
    const isBooked = bookedRooms.has(room.name);

    const div = document.createElement("div");
    div.className = "room-card";
    div.innerHTML = `
      <h3>${room.name}</h3>
      <p>Capacity: ${room.capacity}</p>
      <p>Status: ${isBooked ? "Booked" : "Available"}</p>
      <button class="book-btn" ${isBooked ? "disabled" : ""} onclick="openBookingForm('${room.name}')">
        ${isBooked ? "Booked" : "Book"}
      </button>
    `;

    roomList.appendChild(div);
  });
});

// Open booking form
window.openBookingForm = function (roomName) {
  document.getElementById("booking-form-section").style.display = "block";
  document.getElementById("room").value = roomName;
  document.getElementById("date-booking").value = selectedDate;
  document.getElementById("start-booking").value = selectedStart;
  document.getElementById("end-booking").value = selectedEnd;
};

// Close booking form
window.closeBookingForm = function () {
  document.getElementById("booking-form-section").style.display = "none";
  document.getElementById("booking-form").reset();
};

// Submit booking request
document.getElementById("booking-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const user = auth.currentUser;
  if (!user) {
    alert("Please login to book.");
    return;
  }

  const room = document.getElementById("room").value;
  const purpose = document.getElementById("purpose").value;

  try {
    await addDoc(collection(db, "bookings"), {
      userId: user.uid,
      room,
      date: selectedDate,
      startTime: selectedStart,
      endTime: selectedEnd,
      purpose,
      status: "pending",
      timestamp: serverTimestamp()
    });

    alert("Booking request submitted!");
    closeBookingForm();
  } catch (err) {
    console.error("Booking error:", err);
    alert("Something went wrong. Please try again.");
  }
});
