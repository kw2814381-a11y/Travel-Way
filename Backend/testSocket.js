import { io } from "socket.io-client";

const hotelId = "6b25c60188409e69df404577";

const socket = io("http://localhost:5000");

socket.on("connect", () => {
    console.log("Connected to server:", socket.id);
    socket.emit("joinHotel", hotelId);
    console.log("Joined hotel room:", hotelId);
});

socket.on("newReview", (review) => {
    console.log("New review received:");
    console.log(review);
});

socket.on("connect_error", (error) => {
    console.log("Connection error:", error.message);
});