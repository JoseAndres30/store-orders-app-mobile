const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Role = require('../models/Role');
const connectDB = require('../config/db');

dotenv.config();

const createUsers = async () => {
  try {
    await connectDB();

    // Obtener roles
    const adminRole = await Role.findOne({ name: 'admin' });
    const employeeRole = await Role.findOne({ name: 'employee' });

    if (!adminRole || !employeeRole) {
      console.error('Roles no encontrados');
      process.exit(1);
    }

    // Crear usuario administrador
    const adminExists = await User.findOne({ email: 'admin@gmail.com' });
    if (!adminExists) {
      await User.create({
        name: 'Administrador',
        email: 'admin@gmail.com',
        password: '123456',
        role: adminRole._id
      });
      console.log('Usuario administrador creado');
    }

    // Crear usuario empleado
    const employeeExists = await User.findOne({ email: 'empleado@gmail.com' });
    if (!employeeExists) {
      await User.create({
        name: 'Empleado',
        email: 'empleado@gmail.com',
        password: '123456',
        role: employeeRole._id
      });
      console.log('Usuario empleado creado');
    }

    console.log('Usuarios creados exitosamente');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

createUsers();