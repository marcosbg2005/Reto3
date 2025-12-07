const fs = require('fs');
const path = require('path');

// Rutas a los archivos JSON
const usersPath = path.join(__dirname, 'users.json');
const moviesPath = path.join(__dirname, 'movies.json');

function readJSON(filePath) {
    try {
        const data = fs.readFileSync(filePath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error leyendo ${filePath}:`, error);
        return [];
    }
}

module.exports = {
    getAllMovies: () => readJSON(moviesPath),
    getAllUsers: () => readJSON(usersPath),
    
    // Buscar película por ID
    getMovieById: (id) => {
        const movies = readJSON(moviesPath);
        return movies.find(m => m.id == id);
    },

    // Buscar usuario por email (para el login)
    findUserByEmail: (email) => {
        const users = readJSON(usersPath);
        return users.find(u => u.email === email);
    }
};