/**
 * In-memory data store. Swap for PostgreSQL/MongoDB in production by
 * keeping this module's interface stable.
 */
const { SPACES } = require('./spaces');

const users = [
  {
    id: 1,
    email: 'arjun@spacebook.in',
    password: 'password123',
    firstName: 'Arjun',
    lastName: 'Sharma',
    phone: '+91 98765 43210',
    role: 'admin',
  },
];

const bookings = [];
let bookingIdSeq = 1;

function nextBookingId() {
  return bookingIdSeq++;
}

function getSpaces() {
  return SPACES;
}

function findSpace(id) {
  return SPACES.find((s) => s.id === id);
}

function findUserByEmail(email) {
  return users.find((u) => u.email === email);
}

function addUser(user) {
  const newUser = { ...user, id: users.length + 1 };
  users.push(newUser);
  return newUser;
}

function getBookings() {
  return bookings;
}

function getBookingsForUser(userId) {
  return bookings.filter((b) => b.userId === userId);
}

function findBooking(id) {
  return bookings.find((b) => b.id === id);
}

function addBooking(booking) {
  bookings.push(booking);
  return booking;
}

module.exports = {
  nextBookingId,
  getSpaces,
  findSpace,
  findUserByEmail,
  addUser,
  getBookings,
  getBookingsForUser,
  findBooking,
  addBooking,
};
