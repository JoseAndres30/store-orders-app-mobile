import { View, ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Chrome as Home, User, Package, ShoppingBag, Settings, Users, UserPlus } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';

function CustomTabBar({ state, descriptors, navigation }: any) {
  const { user } = useAuth();
  
  // Define which tabs are visible for each role
  const isAdmin = user?.role === 'admin';
  const isEmployee = user?.role === 'employee';
  const isClient = user?.role === 'client';
  const isAdminOrEmployee = isAdmin || isEmployee;

  const getTabIcon = (routeName: string, focused: boolean) => {
    const iconColor = focused ? '#0066CC' : '#666';
    const iconSize = 24;

    switch (routeName) {
      case 'index':
        return <Home size={iconSize} color={iconColor} />;
      case 'products':
        return <Package size={iconSize} color={iconColor} />;
      case 'catalog':
        return <ShoppingBag size={iconSize} color={iconColor} />;
      case 'orders':
        return <Settings size={iconSize} color={iconColor} />;
      case 'admin/orders':
        return <Settings size={iconSize} color={iconColor} />;
      case 'admin/users':
        return <Users size={iconSize} color={iconColor} />;
      case 'admin/employees':
        return <UserPlus size={iconSize} color={iconColor} />;
      case 'profile':
        return <User size={iconSize} color={iconColor} />;
      default:
        return <Home size={iconSize} color={iconColor} />;
    }
  };

  const getTabLabel = (routeName: string) => {
    switch (routeName) {
      case 'index':
        return 'Inicio';
      case 'products':
        return 'Productos';
      case 'catalog':
        return 'Catálogo';
      case 'orders':
        return 'Mis Órdenes';
      case 'admin/orders':
        return 'Gestión Órdenes';
      case 'admin/users':
        return 'Usuarios';
      case 'admin/employees':
        return 'Empleados';
      case 'profile':
        return 'Perfil';
      default:
        return routeName;
    }
  };

  const shouldShowTab = (routeName: string) => {
    switch (routeName) {
      case 'products':
      case 'admin/users':
      case 'admin/employees':
        return isAdmin;
      case 'admin/orders':
        return isAdminOrEmployee; // Solo admin y empleados
      case 'orders':
        return isClient; // Solo clientes
      default:
        return true;
    }
  };

  const visibleRoutes = state.routes.filter((route: any) => shouldShowTab(route.name));

  return (
    <View style={styles.tabBarContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabBarScrollContent}
        style={styles.tabBarScroll}
      >
        {visibleRoutes.map((route: any, index: number) => {
          const originalIndex = state.routes.findIndex((r: any) => r.key === route.key);
          const { options } = descriptors[route.key];
          const label = getTabLabel(route.name);
          const isFocused = state.index === originalIndex;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={[
                styles.tabItem,
                isFocused && styles.tabItemActive,
                index === 0 && styles.tabItemFirst,
                index === visibleRoutes.length - 1 && styles.tabItemLast
              ]}
            >
              <View style={styles.tabContent}>
                {getTabIcon(route.name, isFocused)}
                <Text style={[
                  styles.tabLabel,
                  isFocused && styles.tabLabelActive
                ]}>
                  {label}
                </Text>
              </View>
              {isFocused && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function TabLayout() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isEmployee = user?.role === 'employee';
  const isClient = user?.role === 'client';
  const isAdminOrEmployee = isAdmin || isEmployee;

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' }, // Hide default tab bar
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
        }}
      />
      
      {isAdmin && (
        <Tabs.Screen
          name="products"
          options={{
            title: 'Productos',
          }}
        />
      )}

      <Tabs.Screen
        name="catalog"
        options={{
          title: 'Catálogo',
        }}
      />

      {/* Vista de órdenes para clientes */}
      {isClient && (
        <Tabs.Screen
          name="orders"
          options={{
            title: 'Mis Órdenes',
          }}
        />
      )}

      {/* Vista de gestión de órdenes para admin y empleados */}
      {isAdminOrEmployee && (
        <Tabs.Screen
          name="admin/orders"
          options={{
            title: 'Gestión Órdenes',
          }}
        />
      )}

      {isAdmin && (
        <Tabs.Screen
          name="admin/users"
          options={{
            title: 'Usuarios',
          }}
        />
      )}

      {isAdmin && (
        <Tabs.Screen
          name="admin/employees"
          options={{
            title: 'Empleados',
          }}
        />
      )}

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 8,
    paddingBottom: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabBarScroll: {
    flexGrow: 0,
  },
  tabBarScrollContent: {
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tabItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    backgroundColor: 'transparent',
  },
  tabItemActive: {
    backgroundColor: '#f0f8ff',
  },
  tabItemFirst: {
    marginLeft: 8,
  },
  tabItemLast: {
    marginRight: 8,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
    textAlign: 'center',
  },
  tabLabelActive: {
    color: '#0066CC',
    fontWeight: '600',
  },
  activeIndicator: {
    position: 'absolute',
    top: -8,
    left: '50%',
    marginLeft: -12,
    width: 24,
    height: 3,
    backgroundColor: '#0066CC',
    borderRadius: 2,
  },
});