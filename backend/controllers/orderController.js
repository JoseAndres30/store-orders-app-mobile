const Order = require('../models/Order');

// @desc    Crear un nuevo pedido
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { items, total, description } = req.body;

    const order = await Order.create({
      user: req.user._id,
      items,
      total,
      description
    });

    await order.populate([
      {
        path: 'items.product',
      },
      {
        path: 'user',
        select: 'name email isActive'
      }
    ]);

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error al crear el pedido'
    });
  }
};

// @desc    Obtener pedidos del usuario
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    let query = {};

    // Si no es admin o empleado, solo mostrar sus propias órdenes
    if (req.user.role.name === 'client') {
      query.user = req.user._id;
    }

    // Filtrar por fecha
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    // Filtrar por estado
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('items.product')
      .populate({
        path: 'user',
        select: 'name email isActive'
      })
      .sort('-createdAt');

    // Transformar los datos para manejar usuarios inactivos
    const transformedOrders = orders.map(order => {
      const orderObject = order.toObject();
      
      // Si el usuario no existe o está inactivo, establecer user como null
      if (!orderObject.user || !orderObject.user.isActive) {
        orderObject.user = null;
      }
      
      return orderObject;
    });

    // Calcular el total de ventas solo de órdenes completadas
    const totalSales = transformedOrders
      .filter(order => order.status === 'completed')
      .reduce((acc, order) => acc + order.total, 0);

    res.status(200).json({
      success: true,
      data: transformedOrders,
      totalSales
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener los pedidos'
    });
  }
};

// @desc    Actualizar estado de la orden
// @route   PATCH /api/orders/:id/status
// @access  Private (Admin/Employee only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate([
      {
        path: 'items.product'
      },
      {
        path: 'user',
        select: 'name email isActive'
      }
    ]);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Transformar la orden para manejar usuarios inactivos
    const orderObject = order.toObject();
    if (!orderObject.user || !orderObject.user.isActive) {
      orderObject.user = null;
    }

    res.status(200).json({
      success: true,
      data: orderObject
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar el estado de la orden'
    });
  }
};