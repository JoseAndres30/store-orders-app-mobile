import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, RefreshControl, StatusBar, Image } from 'react-native';
import { Package, Clock, AlertCircle, ChevronRight, RefreshCw, Zap, Shield } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { buildApiEndpoint } from '@/config/api';
import { LinearGradient } from 'expo-linear-gradient';

interface OrderItem {
  product: {
    _id: string;
    name: string;
    price: number;
  };
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  description?: string;
  createdAt: string;
}

export default function OrdersScreen() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setError(null);
      const response = await fetch(buildApiEndpoint('/orders'), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al cargar las órdenes');
      }

      setOrders(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar las órdenes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const toggleOrderExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return ['#FF9800', '#F57C00'];
      case 'processing':
        return ['#2389DA', '#0A2342'];
      case 'completed':
        return ['#4CAF50', '#388E3C'];
      case 'cancelled':
        return ['#F44336', '#D32F2F'];
      default:
        return ['#95a5a6', '#7f8c8d'];
    }
  };

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return <Clock size={16} color="#fff" />;
      case 'processing':
        return <RefreshCw size={16} color="#fff" />;
      case 'completed':
        return <Package size={16} color="#fff" />;
      case 'cancelled':
        return <AlertCircle size={16} color="#fff" />;
      default:
        return <Package size={16} color="#fff" />;
    }
  };

  const getStatusText = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'Pendiente';
      case 'processing':
        return 'En proceso';
      case 'completed':
        return 'Completado';
      case 'cancelled':
        return 'Cancelado';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderOrderItem = ({ item }: { item: Order }) => {
    const isExpanded = expandedOrder === item._id;
    const statusColors = getStatusColor(item.status);
    
    return (
      <TouchableOpacity 
        style={styles.orderCard}
        onPress={() => toggleOrderExpand(item._id)}
        activeOpacity={0.9}
      >
        <View style={styles.orderHeader}>
          <View style={styles.orderIdContainer}>
            <Text style={styles.orderIdLabel}>Orden</Text>
            <Text style={styles.orderId}>#{item._id.slice(-8)}</Text>
          </View>
          
          <View style={styles.statusContainer}>
            <LinearGradient
              colors={statusColors}
              style={styles.statusBadge}
            >
              {getStatusIcon(item.status)}
              <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
            </LinearGradient>
            <ChevronRight 
              size={20} 
              color="#0A2342" 
              style={[
                styles.expandIcon,
                isExpanded && styles.expandIconRotated
              ]} 
            />
          </View>
        </View>

        <View style={styles.orderSummary}>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Fecha:</Text>
            <Text style={styles.orderInfoValue}>{formatDate(item.createdAt)}</Text>
          </View>
          
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Total:</Text>
            <Text style={styles.orderTotal}>${item.total.toFixed(2)}</Text>
          </View>
          
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfoLabel}>Productos:</Text>
            <Text style={styles.orderInfoValue}>{item.items.length}</Text>
          </View>
        </View>

        {isExpanded && (
          <View style={styles.orderDetails}>
            <View style={styles.itemsList}>
              {item.items.map((orderItem, index) => (
                <View key={index} style={styles.itemRow}>
                  <View style={styles.itemQuantityBadge}>
                    <Text style={styles.itemQuantityText}>{orderItem.quantity}</Text>
                  </View>
                  <Text style={styles.itemName}>{orderItem.product.name}</Text>
                  <Text style={styles.itemPrice}>${(orderItem.price * orderItem.quantity).toFixed(2)}</Text>
                </View>
              ))}
            </View>

            {item.description && (
              <View style={styles.descriptionContainer}>
                <Text style={styles.descriptionLabel}>Notas:</Text>
                <Text style={styles.description}>{item.description}</Text>
              </View>
            )}

            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>${item.total.toFixed(2)}</Text>
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient
          colors={['#0A2342', '#126E82']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.headerTitle}>Mis Órdenes</Text>
            <Text style={styles.headerSubtitle}>Historial de pedidos</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Zap size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>
        
        <View style={styles.authRequiredContainer}>
          <Image 
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/1178/1178899.png' }} 
            style={styles.authRequiredImage} 
          />
          <Text style={styles.authRequiredTitle}>Acceso Restringido</Text>
          <Text style={styles.authRequiredMessage}>Inicia sesión para ver tu historial de órdenes</Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient
          colors={['#0A2342', '#126E82']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.headerTitle}>Mis Órdenes</Text>
            <Text style={styles.headerSubtitle}>Historial de pedidos</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Zap size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2389DA" />
          <Text style={styles.loadingText}>Cargando órdenes...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
        <LinearGradient
          colors={['#0A2342', '#126E82']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.headerTitle}>Mis Órdenes</Text>
            <Text style={styles.headerSubtitle}>Historial de pedidos</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Zap size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>
        
        <View style={styles.errorContainer}>
          <AlertCircle size={60} color="#F44336" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchOrders}>
            <LinearGradient
              colors={['#2389DA', '#0A2342']}
              style={styles.retryButtonGradient}
            >
              <Text style={styles.retryButtonText}>Reintentar</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A2342" />
      <LinearGradient
        colors={['#0A2342', '#126E82']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View>
          <Text style={styles.headerTitle}>Mis Órdenes</Text>
          <Text style={styles.headerSubtitle}>Historial de pedidos</Text>
        </View>
        <View style={styles.headerIcons}>
          <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
          <Zap size={20} color="#FFFFFF" />
        </View>
      </LinearGradient>

      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2389DA']}
            tintColor="#2389DA"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Image 
              source={{ uri: 'https://cdn-icons-png.flaticon.com/512/4076/4076432.png' }} 
              style={styles.emptyImage} 
            />
            <Text style={styles.emptyTitle}>Sin órdenes</Text>
            <Text style={styles.emptyText}>No tienes órdenes registradas aún</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E8ED',
  },
  orderIdContainer: {
    flexDirection: 'column',
  },
  orderIdLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  orderId: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0A2342',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  expandIcon: {
    transform: [{ rotate: '0deg' }],
  },
  expandIconRotated: {
    transform: [{ rotate: '90deg' }],
  },
  orderSummary: {
    padding: 16,
    backgroundColor: '#F9FAFC',
  },
  orderInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  orderInfoValue: {
    fontSize: 14,
    color: '#0A2342',
    fontWeight: '500',
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2389DA',
  },
  orderDetails: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E1E8ED',
  },
  itemsList: {
    gap: 12,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemQuantityBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E1E8ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemQuantityText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0A2342',
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: '#0A2342',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2389DA',
  },
  descriptionContainer: {
    backgroundColor: '#F9FAFC',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  descriptionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0A2342',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E1E8ED',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0A2342',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2389DA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#0A2342',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#0A2342',
    textAlign: 'center',
    marginVertical: 16,
  },
  retryButton: {
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  retryButtonGradient: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
    opacity: 0.7,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0A2342',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  authRequiredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  authRequiredImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
    opacity: 0.7,
  },
  authRequiredTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0A2342',
    marginBottom: 8,
  },
  authRequiredMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});