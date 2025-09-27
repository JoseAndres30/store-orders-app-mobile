import { StyleSheet, Text, TextInput, TouchableOpacity, View, Image, StatusBar, Animated } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { useEffect, useRef } from 'react';
import { LogOut, User as UserIcon, Mail, Shield, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const handleLogin = () => {
    router.push('/login');
  };

  const handleLogout = () => {
    logout();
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
            <Text style={styles.headerTitle}>Mi Perfil</Text>
            <Text style={styles.headerSubtitle}>Inicia sesión para ver tu perfil</Text>
          </View>
          <View style={styles.headerIcons}>
            <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Zap size={20} color="#FFFFFF" />
          </View>
        </LinearGradient>

        <Animated.View 
          style={[
            styles.content, 
            { 
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.card}>
            <LinearGradient
              colors={['#E3F2FD', '#BBDEFB']}
              style={styles.cardGradient}
            >
              <View style={styles.cardHeader}>
                <UserIcon size={24} color="#2389DA" />
                <Text style={styles.cardTitle}>Información Personal</Text>
              </View>
              
              <View style={styles.form}>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Nombre</Text>
                  <View style={styles.inputWrapper}>
                    <View style={styles.inputIconContainer}>
                      <UserIcon size={18} color="#999" />
                    </View>
                    <TextInput
                      style={styles.input}
                      placeholder="Nombre"
                      editable={false}
                      placeholderTextColor="#999"
                    />
                  </View>
                </View>

                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Correo electrónico</Text>
                  <View style={styles.inputWrapper}>
                    <View style={styles.inputIconContainer}>
                      <Mail size={18} color="#999" />
                    </View>
                    <TextInput
                      style={styles.input}
                      placeholder="Correo electrónico"
                      editable={false}
                      placeholderTextColor="#999"
                    />
                  </View>
                </View>

                <TouchableOpacity 
                  style={styles.button} 
                  onPress={handleLogin}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#2389DA', '#0A2342']}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.buttonText}>Iniciar Sesión</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
          
          <View style={styles.securityNote}>
            <Shield size={16} color="#2389DA" />
            <Text style={styles.securityText}>
              Tus datos están protegidos con la más alta seguridad
            </Text>
          </View>
        </Animated.View>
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
        <View style={styles.headerContent}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={['#2389DA', '#0A2342']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
            </LinearGradient>
          </View>
          <View>
            <Text style={styles.headerTitle}>Mi Perfil</Text>
            <Text style={styles.headerSubtitle}>¡Bienvenido, {user.name}!</Text>
          </View>
        </View>
        <View style={styles.headerIcons}>
          <Shield size={20} color="#FFFFFF" style={{marginRight: 8}} />
          <Zap size={20} color="#FFFFFF" />
        </View>
      </LinearGradient>

      <Animated.View 
        style={[
          styles.content, 
          { 
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.card}>
          <LinearGradient
            colors={['#FFFFFF', '#F9FAFC']}
            style={styles.cardGradient}
          >
            <View style={styles.cardHeader}>
              <UserIcon size={24} color="#2389DA" />
              <Text style={styles.cardTitle}>Información Personal</Text>
            </View>
            
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Nombre</Text>
                <View style={styles.inputWrapper}>
                  <View style={styles.inputIconContainer}>
                    <UserIcon size={18} color="#2389DA" />
                  </View>
                  <TextInput
                    style={styles.input}
                    value={user.name}
                    editable={false}
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Correo electrónico</Text>
                <View style={styles.inputWrapper}>
                  <View style={styles.inputIconContainer}>
                    <Mail size={18} color="#2389DA" />
                  </View>
                  <TextInput
                    style={styles.input}
                    value={user.email}
                    editable={false}
                  />
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#F44336', '#D32F2F']}
            style={styles.logoutButtonGradient}
          >
            <LogOut size={18} color="#fff" />
            <Text style={styles.buttonText}>Cerrar Sesión</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.securityNote}>
          <Shield size={16} color="#2389DA" />
          <Text style={styles.securityText}>
            Tus datos están protegidos con la más alta seguridad
          </Text>
        </View>
      </Animated.View>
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
    paddingTop: 50,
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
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
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
    gap: 20,
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardGradient: {
    padding: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0A2342',
    marginLeft: 12,
  },
  form: {
    gap: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E1E8ED',
    borderRadius: 12,
    backgroundColor: '#F9FAFC',
    overflow: 'hidden',
  },
  inputIconContainer: {
    width: 50,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(35, 137, 218, 0.1)',
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    height: 56,
    fontSize: 16,
    color: '#0A2342',
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
    shadowColor: '#2389DA',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonGradient: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#F44336',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  logoutButtonGradient: {
    height: 56,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  securityText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    textAlign: 'center',
  },
});