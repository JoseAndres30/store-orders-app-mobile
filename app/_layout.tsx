import { useEffect, useState, useRef } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { 
  Modal, 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Image, 
  Animated, 
  Dimensions,
  Platform
} from 'react-native';
import { router } from 'expo-router';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useAuth } from '@/hooks/useAuth';
import { LinearGradient } from 'expo-linear-gradient';
import { Zap, UserPlus, LogIn, ChevronRight } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function RootLayout() {
  useFrameworkReady();
  const { user } = useAuth();
  const [showPromo, setShowPromo] = useState(true);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  
  useEffect(() => {
    if (showPromo && !user) {
      // Start animations when modal is shown
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [showPromo, user]);

  const handleCloseModal = () => {
    // Animate out before closing
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start(() => {
      setShowPromo(false);
    });
  };

  const navigateTo = (route) => {
    handleCloseModal();
    // Small delay to allow animation to complete
    setTimeout(() => {
      router.push(route);
    }, 100);
  };

  return (
    <>
      <Stack 
        screenOptions={{ 
          headerShown: false,
          contentStyle: { backgroundColor: '#F5F7FA' },
          animation: 'slide_from_right',
        }}
        initialRouteName="(auth)"
      >
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="light" />

      {!user && (
        <Modal
          animationType="none" // We'll handle animations ourselves
          transparent={true}
          visible={showPromo}
          onRequestClose={handleCloseModal}
        >
          <Animated.View 
            style={[
              styles.modalOverlay,
              { opacity: fadeAnim }
            ]}
          >
            <Animated.View 
              style={[
                styles.modalContent,
                { 
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }]
                }
              ]}
            >
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: 'https://images.pexels.com/photos/1714208/pexels-photo-1714208.jpeg' }}
                  style={styles.promoImage}
                />
                <LinearGradient
                  colors={['rgba(10, 35, 66, 0.7)', 'rgba(10, 35, 66, 0.95)']}
                  style={styles.imageOverlay}
                />
                <View style={styles.logoContainer}>
                  <LinearGradient
                    colors={['#2389DA', '#0A2342']}
                    style={styles.logoBackground}
                  >
                    <Zap size={32} color="#fff" />
                  </LinearGradient>
                </View>
              </View>
              
              <View style={styles.textContainer}>
                <Text style={styles.title}>¡Bienvenido a JVTRONIC!</Text>
                <Text style={styles.subtitle}>
                  Regístrate o inicia sesión para hacer tus pedidos y proteger tus equipos electrónicos
                </Text>
              </View>
              
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => navigateTo('/register')}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['#2389DA', '#0A2342']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    <UserPlus size={20} color="#fff" />
                    <Text style={styles.buttonText}>Registrarse</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => navigateTo('/login')}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['#0A2342', '#126E82']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    <LogIn size={20} color="#fff" />
                    <Text style={styles.buttonText}>Iniciar Sesión</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              
              <TouchableOpacity
                style={styles.skipButton}
                onPress={handleCloseModal}
                activeOpacity={0.7}
              >
                <Text style={styles.skipButtonText}>Continuar sin cuenta</Text>
                <ChevronRight size={16} color="#666" />
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(10, 35, 66, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  imageContainer: {
    width: '100%',
    height: 200,
    position: 'relative',
  },
  promoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  logoContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [
      { translateX: -35 },
      { translateY: -35 }
    ],
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoBackground: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0A2342',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 12,
  },
  button: {
    width: '100%',
    borderRadius: 16,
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
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    width: '100%',
    justifyContent: 'center',
  },
  skipButtonText: {
    color: '#666',
    fontSize: 14,
    marginRight: 4,
  },
});