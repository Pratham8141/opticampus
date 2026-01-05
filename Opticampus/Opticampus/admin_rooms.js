import { auth, db } from "./firebaseauth.js";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

window.addEventListener("DOMContentLoaded", async () => {
  const list = document.getElementById("room-list");
  const roomsRef = collection(db, "rooms");
  const bookingsRef = collection(db, "bookings");

  const snapshot = await getDocs(roomsRef);
  const now = new Date();

  list.innerHTML = "";

  for (const docSnap of snapshot.docs) {
    const room = docSnap.data();

    // Check bookings for this room
    const bookingQuery = query(
      bookingsRef,
      where("roomName", "==", room.name)
    );
    const bookingsSnap = await getDocs(bookingQuery);

    let isBooked = false;
    let bookingInfo = "";

    bookingsSnap.forEach((bookingDoc) => {
      const booking = bookingDoc.data();
      const start = new Date(booking.startTime);
      const end = new Date(booking.endTime);

      if (now >= start && now <= end) {
        isBooked = true;
        bookingInfo = `<p><strong>Booked from:</strong> ${start.toLocaleString()}<br>
                       <strong>to:</strong> ${end.toLocaleString()}</p>`;
      }
    });

    const div = document.createElement("div");
    div.className = "room-card";
    div.style.backgroundColor = isBooked ? "#f8d7da" : "#d4edda"; // red-ish if booked, green if available

    div.innerHTML = `
      <h3>${room.name}</h3>
      <p><strong>Capacity:</strong> ${room.capacity}</p>
      <p><strong>Location:</strong> ${room.location}</p>
      ${isBooked ? bookingInfo : "<p><strong>Status:</strong> Available</p>"}
    `;
    list.appendChild(div);
  }

  // Handle room form submission
  const form = document.getElementById("add-room-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("room-name").value.trim();
    const capacity = parseInt(document.getElementById("capacity").value);
    const location = document.getElementById("location").value.trim();

    if (!name || !capacity || !location) {
      alert("Please fill all fields.");
      return;
    }

    try {
      await setDoc(doc(db, "rooms", name), { name, capacity, location });
      alert("Room added successfully!");
      window.location.reload();
    } catch (error) {
      console.error("Error adding room:", error);
      alert("Failed to add room. Please try again.");
    }
  });
});
