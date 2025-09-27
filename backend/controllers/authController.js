const User = require('../models/User');
const Role = require('../models/Role');

// @desc    Registrar usuario
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Verificar si el usuario ya existe
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        success: false,
        message: 'El usuario ya existe'
      });
    }

    // Obtener el rol de cliente
    const clientRole = await Role.findOne({ name: 'client' });
    if (!clientRole) {
      return res.status(500).json({
        success: false,
        message: 'Error del sistema: Rol de cliente no encontrado'
      });
    }

    // Crear usuario
    user = await User.create({
      name,
      email,
      password,
      role: clientRole._id
    });

    // Generar token
    const token = user.getSignedJwtToken();

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: clientRole.name
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar el usuario'
    });
  }
};

// @desc    Login usuario
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar email y password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Por favor proporcione email y contraseña'
      });
    }

    // Verificar usuario
    const user = await User.findOne({ email }).select('+password').populate('role');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Generar token
    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role.name
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión'
    });
  }
};

// @desc    Crear empleado (solo admin)
// @route   POST /api/auth/create-employee
// @access  Private/Admin
exports.createEmployee = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Verificar si el usuario ya existe
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe un usuario con este correo electrónico'
      });
    }

    // Obtener el rol de empleado
    const employeeRole = await Role.findOne({ name: 'employee' });
    if (!employeeRole) {
      return res.status(500).json({
        success: false,
        message: 'Error del sistema: Rol de empleado no encontrado'
      });
    }

    // Crear empleado
    user = await User.create({
      name,
      email,
      password,
      role: employeeRole._id
    });

    res.status(201).json({
      success: true,
      message: 'Empleado creado exitosamente',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: employeeRole.name
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el empleado'
    });
  }
};