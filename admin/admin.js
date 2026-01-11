// // admin.js (Backend)
// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');

// const app = express();
// app.use(cors());
// app.use(express.json());

// // --- MongoDB Connection ---
// const DB_URL = 'mongodb://127.0.0.1:27017/moviemate_db';
// mongoose.connect(DB_URL, { useNewUrlParser: true, useUnifiedTopology: true })
//   .then(() => console.log('MongoDB connected'))
//   .catch(err => console.error('MongoDB connection error:', err));

// // --- Schemas ---
// // Since collections exist, we set strict:false
// const movieSchema = new mongoose.Schema({}, { strict: false });
// const bookingSchema = new mongoose.Schema({}, { strict: false });
// const userSchema = new mongoose.Schema({}, { strict: false });
// const concessionSchema = new mongoose.Schema({}, { strict: false });

// const Movie = mongoose.model('movies', movieSchema, 'movies');         // third param = existing collection name
// const Booking = mongoose.model('bookings', bookingSchema, 'bookings');
// const User = mongoose.model('users', userSchema, 'users');
// const Concession = mongoose.model('concessions', concessionSchema, 'concessions');

// // --- Movie Routes ---
// app.get('/api/movies', async (req, res) => {
//   const movies = await Movie.find();
//   res.json(movies);
// });

// app.post('/api/movies', async (req, res) => {
//   const newMovie = new Movie(req.body);
//   await newMovie.save();
//   res.json({ message: 'Movie added', movie: newMovie });
// });

// app.delete('/api/movies/:id', async (req, res) => {
//   await Movie.findByIdAndDelete(req.params.id);
//   res.json({ message: 'Movie deleted' });
// });

// // --- Booking Routes ---
// app.get('/api/bookings', async (req, res) => {
//   const bookings = await Booking.find();
//   res.json(bookings);
// });

// // --- Users Routes ---
// app.get('/api/users', async (req, res) => {
//   const users = await User.find();
//   res.json(users);
// });

// // --- Concessions Routes ---
// app.get('/api/concessions', async (req, res) => {
//   const items = await Concession.find();
//   res.json(items);
// });

// app.post('/api/concessions', async (req, res) => {
//   const newItem = new Concession(req.body);
//   await newItem.save();
//   res.json({ message: 'Concession added', item: newItem });
// });

// app.delete('/api/concessions/:id', async (req, res) => {
//   await Concession.findByIdAndDelete(req.params.id);
//   res.json({ message: 'Concession deleted' });
// });

// // --- Start Server ---
// // --- Start Server ---
// const PORT = 5004;
// app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));



const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- MongoDB Connection ---
const DB_URL = 'mongodb://127.0.0.1:27017/moviemate_db';
mongoose.connect(DB_URL, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// --- Schemas ---
const movieSchema = new mongoose.Schema({}, { strict: false });
const bookingSchema = new mongoose.Schema({}, { strict: false });
const userSchema = new mongoose.Schema({}, { strict: false });
const concessionSchema = new mongoose.Schema({}, { strict: false });
const theaterSchema = new mongoose.Schema({}, { strict: false });


const Movie = mongoose.model('movies', movieSchema, 'movies');
const Booking = mongoose.model('bookings', bookingSchema, 'bookings');
const User = mongoose.model('users', userSchema, 'users');
const Concession = mongoose.model('concessions', concessionSchema, 'concessions');
const Theater = mongoose.model('theaters', theaterSchema, 'theaters');

// --- Movie Routes ---
// GET all movies
app.get('/api/movies', async (req, res) => {
  const movies = await Movie.find();
  const mapped = movies.map(m => ({
    _id: m._id,
    title: m.title,       // match frontend
    year: m.year,
    rating: m.rating,
    genre: m.genre,
    duration: m.duration,
    theaters: m.theaters || []
  }));
  res.json(mapped);
});


// POST add new movie
// POST add new movie
app.post('/api/movies', async (req, res) => {
  try {
    const { title, year, rating, genre, duration, theaters } = req.body;
    const newMovie = new Movie({ title, year, rating, genre, duration, theaters: theaters || [] });
    await newMovie.save();
    res.json({ message: 'Movie added', movie: newMovie });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error adding movie' });
  }
});


// DELETE a movie
app.delete('/api/movies/:id', async (req, res) => {
  await Movie.findByIdAndDelete(req.params.id);
  res.json({ message: 'Movie deleted' });
});


// --- Booking Routes ---
app.get('/api/bookings', async (req, res) => {
  const bookings = await Booking.find();
  const mapped = bookings.map(b => ({
    _id: b._id,
    movieName: b.movieName || b.movie || b.title,   // in case different field used
    userName: (b.firstName && b.lastName) ? `${b.firstName} ${b.lastName}` : b.userName || b.user,
    showDate: b.showDate || b.show,
    seatsBooked: b.seatsBooked || (Array.isArray(b.seats) ? b.seats.length : 0),
    status: b.status,
    amount: b.amount || b.total
  }));
  res.json(mapped);
});

// --- Users Routes ---
app.get('/api/users', async (req, res) => {
  const users = await User.find();
  const mapped = users.map(u => ({
    _id: u._id,
    name: `${u.firstName} ${u.lastName}`,   // <-- combine firstName + lastName
    email: u.email,
    phone: u.phone,
    isActive: u.isActive
  }));
  res.json(mapped);
});

// --- Concessions Routes ---
// app.get('/api/concessions', async (req, res) => {
//   const items = await Concession.find();
//   const mapped = items.map(c => ({
//     _id: c._id,
//     name: c.name || c.itemName,
//     sold: c.sold || c.quantity || 0,
//     totalRevenue: c.totalRevenue || c.price || 0
//   }));
//   res.json(mapped);
// });


// app.post('/api/concessions', async (req, res) => {
//   const newItem = new Concession(req.body);
//   await newItem.save();
//   res.json({ message: 'Concession added', item: newItem });
// });

// app.delete('/api/concessions/:id', async (req, res) => {
//   await Concession.findByIdAndDelete(req.params.id);
//   res.json({ message: 'Concession deleted' });
// });

// --- Concessions Routes ---

// GET all concessions
app.get('/api/concessions', async (req, res) => {
  try {
    const items = await Concession.find();
    const mapped = items.map(c => ({
      _id: c._id,
      name: c.name || c.itemName || "Unnamed Item",
      sold: c.sold || c.quantity || 0,
      totalRevenue: c.totalRevenue || c.price || 0
    }));
    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching concessions' });
  }
});

// POST new concession
app.post('/api/concessions', async (req, res) => {
  try {
    const { name, sold, totalRevenue, itemName, quantity, price } = req.body;

    const newItem = new Concession({
      name: name || itemName || "Unnamed Item",
      sold: sold || quantity || 0,
      totalRevenue: totalRevenue || price || 0
    });

    await newItem.save();
    res.json({ message: 'Concession added', item: newItem });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error adding concession' });
  }
});

// DELETE concession by ID
app.delete('/api/concessions/:id', async (req, res) => {
  try {
    await Concession.findByIdAndDelete(req.params.id);
    res.json({ message: 'Concession deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error deleting concession' });
  }
});

app.get('/api/theaters', async (req, res) => {
  try {
    const theaters = await Theater.find();
    const mapped = theaters.map(t => ({
      _id: t._id,
      name: t.name || t.theaterName || "Unnamed",
      location: t.location || "-",
      distance: t.distance || "-"
    }));
    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching theaters' });
  }
});

// POST add theater
app.post('/api/theaters', async (req, res) => {
  try {
    const { name, location, distance } = req.body;
    if (!name) return res.status(400).json({ message: 'Theater name is required' });

    const newTheater = new Theater({ name, location, distance });
    await newTheater.save();
    res.json({ message: 'Theater added', theater: newTheater });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error adding theater' });
  }
});

// DELETE theater
app.delete('/api/theaters/:id', async (req, res) => {
  try {
    await Theater.findByIdAndDelete(req.params.id);
    res.json({ message: 'Theater deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error deleting theater' });
  }
});


// --- Start Server ---
const PORT = 5004;
app.listen(PORT, () => console.log(`🚀 Backend running at http://localhost:${PORT}`));