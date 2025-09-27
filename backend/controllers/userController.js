const User = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .populate({
        path: 'role',
        select: 'name'
      })
      .select('-password')
      .sort('-createdAt');

    // Transformamos los datos para el formato esperado por el cliente
    const transformedUsers = users
      .filter(user => user.isActive) // Filtramos los usuarios activos después de obtener todos
      .map(user => ({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: {
          name: user.role.name
        },
        createdAt: user.createdAt
      }));

    res.status(200).json({
      success: true,
      data: transformedUsers
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los usuarios'
    });
  }
};

// @desc    Delete user (soft delete)
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'No puedes eliminar tu propia cuenta'
      });
    }

    // Soft delete
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar el usuario'
    });
  }
};