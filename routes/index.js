var express = require('express');
var router = express.Router();
const dataProvider = require('../data/dataProvider');

/* --- MIDDLEWARE DE SEGURIDAD --- */
function isAuthenticated(req, res, next) {
  if (req.session.user) {
    next();
  } else {
    res.redirect('/login');
  }
}

/* --- RUTAS PÚBLICAS (Accesibles sin login) --- */

/* GET home page (Inicio público) */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Cines LaKpital' });
});

/* GET login page (Formulario) */
router.get('/login', function(req, res, next) {
  if (req.session.user) return res.redirect('/iniciado');
  res.render('login', { title: 'Inicio de Sesión', isLoginPage: true });
});

/* POST login (Procesar formulario) */
router.post('/login', function(req, res, next) {
  const { email, password } = req.body;
  
  // Buscar usuario
  const user = dataProvider.findUserByEmail(email);

  // Verificar contraseña
  if (user && user.password === password) {
    req.session.user = user;
    res.redirect('/iniciado');
  } else {
    res.redirect('/login');
  }
});

/* GET logout (Cerrar sesión) */
router.get('/logout', function(req, res) {
  req.session.destroy(); 
  res.redirect('/'); 
});


/* --- RUTAS PRIVADAS (Solo usuarios logueados) --- */

/* GET iniciado page (Mis Películas) */
router.get('/iniciado', isAuthenticated, function(req, res, next) {
  const user = req.session.user;
  
  // Obtenemos los detalles completos de las películas del usuario
  const userMovies = user.copies.map(copy => {
      const movieDetails = dataProvider.getMovieById(copy.movieId);
      return { ...movieDetails, ...copy };
  });

  res.render('iniciado', { 
    title: `Cines LaKpital - Hola ${user.name}`, 
    user: user,
    movies: userMovies 
  });
});

/* GET detalle de película */
router.get('/copia/:id', isAuthenticated, function(req, res, next) {
  const movieId = parseInt(req.params.id);
  const user = req.session.user;

  const movieData = dataProvider.getMovieById(movieId);
  const userCopy = user.copies.find(c => c.movieId === movieId);

  if (movieData && userCopy) {
    res.render('detalle', { 
      title: movieData.title,
      movie: movieData,
      copy: userCopy,
      user: user
    });
  } else {
    res.redirect('/iniciado');
  }
});

/* GET support page (AHORA PROTEGIDA) */
router.get('/support', isAuthenticated, function(req, res, next) {
  res.render('support', { 
    title: 'Soporte', 
    user: req.session.user 
  });
});

/* POST support */
router.post('/support', isAuthenticated, function(req, res, next) {
  res.redirect('/iniciado');
});

module.exports = router;