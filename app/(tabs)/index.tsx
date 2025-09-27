import { useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  TouchableOpacity, 
  Linking, 
  ScrollView, 
  Animated, 
  StatusBar,
  Platform
} from 'react-native';
import { 
  Instagram, 
  MapPin, 
  Phone, 
  Clock, 
  ExternalLink, 
  Zap
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const INSTAGRAM_URL = 'https://www.instagram.com/protectoresdevoltaje';
const WHATSAPP_URL = 'https://wa.me/+584245797081';
const MAPS_URL = 'https://maps.app.goo.gl/9SgWa6ADrABxU3bD8';

const schedules = [
  { day: 'Lunes a Viernes', hours: '8:00 AM - 6:00 PM' },
  { day: 'Sábado', hours: '9:00 AM - 2:00 PM' },
  { day: 'Domingo', hours: 'Cerrado' }
];

export default function HomeScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  // Parallax effect for header image
  const headerImageTranslate = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [0, 50],
    extrapolate: 'clamp'
  });

  // Header content opacity based on scroll
  const headerContentOpacity = scrollY.interpolate({
    inputRange: [0, 200, 300],
    outputRange: [1, 0.5, 0],
    extrapolate: 'clamp'
  });

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  const handleInstagramPress = () => {
    Linking.openURL(INSTAGRAM_URL);
  };

  const handleWhatsAppPress = () => {
    Linking.openURL(WHATSAPP_URL);
  };

  const handleLocationPress = () => {
    Linking.openURL(MAPS_URL);
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      <Animated.ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        <View style={styles.header}>
          <Animated.Image
            source={{ uri: 'https://images.pexels.com/photos/1714208/pexels-photo-1714208.jpeg' }}
            style={[
              styles.headerImage,
              { transform: [{ translateY: headerImageTranslate }] }
            ]}
          />
          <LinearGradient
            colors={['rgba(10, 35, 66, 0.8)', 'rgba(10, 35, 66, 0.95)']}
            style={styles.headerOverlay}
          />
          <Animated.View style={[styles.headerContent, { opacity: headerContentOpacity }]}>
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={['#2389DA', '#0A2342']}
                style={styles.logoBackground}
              >
                <Zap size={40} color="#fff" />
              </LinearGradient>
            </View>
            <Text style={styles.title}>JVTRONIC</Text>
            <Text style={styles.subtitle}>Protección confiable para tus equipos</Text>
          </Animated.View>
        </View>

        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Location Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Ubicación</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.locationCard} 
              onPress={handleLocationPress}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#2389DA', '#0A2342']}
                style={styles.locationIconContainer}
              >
                <MapPin size={24} color="#fff" />
              </LinearGradient>
              
              <View style={styles.locationInfo}>
                <Text style={styles.locationText}>
                5ta Av, C.C. La Pirámide 2do piso 
                </Text>
                <Text style={styles.locationSubtext}>
                San Cristóbal 5001, Táchira
                </Text>
              </View>
              
              <View style={styles.locationAction}>
                <ExternalLink size={20} color="#2389DA" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Schedule Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Horario</Text>
            </View>
            
            <View style={styles.scheduleCard}>
              <LinearGradient
                colors={['#2389DA', '#0A2342']}
                style={styles.scheduleIconContainer}
              >
                <Clock size={24} color="#fff" />
              </LinearGradient>
              
              <View style={styles.scheduleContent}>
                {schedules.map((schedule, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.scheduleItem,
                      index === schedules.length - 1 && styles.scheduleItemLast
                    ]}
                  >
                    <Text style={styles.scheduleDay}>{schedule.day}</Text>
                    <Text 
                      style={[
                        styles.scheduleHours,
                        schedule.hours === 'Cerrado' && styles.scheduleClosed
                      ]}
                    >
                      {schedule.hours}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Contact Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Contáctanos</Text>
            </View>
            
            <View style={styles.socialButtons}>
              <TouchableOpacity 
                style={styles.socialButton} 
                onPress={handleInstagramPress}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#2389DA', '#0A2342']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.socialButtonGradient}
                >
                  <Instagram size={24} color="#fff" />
                  <Text style={styles.socialButtonText}>Instagram</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.socialButton} 
                onPress={handleWhatsAppPress}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#4CAF50', '#2E7D32']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.socialButtonGradient}
                >
                  <Phone size={24} color="#fff" />
                  <Text style={styles.socialButtonText}>WhatsApp</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* About Us Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Sobre Nosotros</Text>
            </View>
            
            <View style={styles.aboutCard}>
              <Text style={styles.aboutText}>
                En JVTRONIC nos especializamos en soluciones de protección eléctrica para todo tipo de equipos tecnológicos. 
                Con más de 10 años de experiencia, ofrecemos productos de alta calidad que garantizan la seguridad de sus dispositivos.
              </Text>
              
              <View style={styles.featuresContainer}>
                <View style={styles.featureItem}>
                  <View style={[styles.featureDot, { backgroundColor: '#2389DA' }]} />
                  <Text style={styles.featureText}>Productos certificados</Text>
                </View>
                <View style={styles.featureItem}>
                  <View style={[styles.featureDot, { backgroundColor: '#4CAF50' }]} />
                  <Text style={styles.featureText}>Garantía extendida</Text>
                </View>
                <View style={styles.featureItem}>
                  <View style={[styles.featureDot, { backgroundColor: '#FF9800' }]} />
                  <Text style={styles.featureText}>Soporte técnico especializado</Text>
                </View>
              </View>
            </View>
          </View>
          
          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.logoContainerSmall}>
              <LinearGradient
                colors={['#2389DA', '#0A2342']}
                style={styles.logoBackgroundSmall}
              >
                <Zap size={20} color="#fff" />
              </LinearGradient>
            </View>
            <Text style={styles.footerText}>JVTRONIC © {new Date().getFullYear()}</Text>
          </View>
        </Animated.View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    height: 400,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  headerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  logoContainer: {
    marginBottom: 20,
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
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  content: {
    flex: 1,
    padding: 20,
    marginTop: -50,
    backgroundColor: '#F5F7FA',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0A2342',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  locationIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  locationInfo: {
    flex: 1,
  },
  locationText: {
    fontSize: 16,
    color: '#0A2342',
    fontWeight: '600',
    marginBottom: 4,
  },
  locationSubtext: {
    fontSize: 14,
    color: '#666',
  },
  locationAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scheduleCard: {
    backgroundColor: '#fff',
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
  scheduleIconContainer: {
    width: '100%',
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scheduleContent: {
    padding: 16,
  },
  scheduleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E8ED',
  },
  scheduleItemLast: {
    borderBottomWidth: 0,
  },
  scheduleDay: {
    fontSize: 16,
    color: '#0A2342',
    fontWeight: '600',
  },
  scheduleHours: {
    fontSize: 16,
    color: '#2389DA',
    fontWeight: '500',
  },
  scheduleClosed: {
    color: '#F44336',
  },
  socialButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  socialButton: {
    flex: 1,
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
  socialButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  socialButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  aboutCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#0A2342',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  aboutText: {
    fontSize: 16,
    color: '#0A2342',
    lineHeight: 24,
    marginBottom: 20,
  },
  featuresContainer: {
    marginTop: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  featureText: {
    fontSize: 15,
    color: '#0A2342',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E1E8ED',
    marginTop: 10,
  },
  logoContainerSmall: {
    marginRight: 8,
  },
  logoBackgroundSmall: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
});