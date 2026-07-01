import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, OrbitControls, Stars } from '@react-three/drei';
import { useTheme } from '../context/ThemeContext';

export function HeroScene() {
  const { theme } = useTheme();

  return (
    <div className="w-full aspect-square max-w-[600px] cursor-grab active:cursor-grabbing relative">
      <Canvas camera={{ position: [0, 0, 10], fov: 35 }} style={{ width: '100%', height: '100%' }}>
        <ambientLight intensity={theme === 'dark' ? 0.1 : 0.2} />
        <directionalLight position={[10, 10, 5]} intensity={theme === 'dark' ? 1.5 : 2} />
        <pointLight position={[-10, -10, -10]} color={theme === 'dark' ? "#ffd700" : "#3b82f6"} intensity={1.5} />
        
        <Float speed={1.5} rotationIntensity={2} floatIntensity={1}>
          {theme === 'dark' ? (
            <group>
              {/* Moon */}
              <mesh>
                <sphereGeometry args={[1.8, 64, 64]} />
                <meshStandardMaterial 
                  color="#d1d5db" 
                  roughness={0.8} 
                  metalness={0.1}
                />
              </mesh>
              {/* Small Planet/Satellite orbiting */}
              <mesh position={[4, 0, 0]}>
                <sphereGeometry args={[0.4, 32, 32]} />
                <meshStandardMaterial color="#3b82f6" />
              </mesh>
            </group>
          ) : (
            <>
              <mesh>
                <torusKnotGeometry args={[1.5, 0.4, 300, 20, 2, 3]} />
                <meshStandardMaterial 
                  color="#3b82f6" 
                  metalness={0.8} 
                  roughness={0.2}
                  wireframe={true}
                />
              </mesh>
              <mesh scale={0.95}>
                <torusKnotGeometry args={[1.5, 0.4, 300, 20, 2, 3]} />
                <MeshDistortMaterial
                  color="#1d4ed8"
                  speed={2}
                  distort={0.4}
                  radius={1}
                  metalness={0.9}
                />
              </mesh>
            </>
          )}
        </Float>
        
        <OrbitControls enableZoom={false} makeDefault autoRotate={theme === 'dark'} autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}

export function ContactScene() {
  const { theme } = useTheme();

  return (
    <div className="h-[400px] w-full cursor-pointer">
      <Canvas camera={{ position: [0, 0, 5] }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        
        <Float speed={5} rotationIntensity={3} floatIntensity={2}>
          {theme === 'dark' ? (
             <mesh>
                <sphereGeometry args={[1.2, 64, 64]} />
                <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.5} />
             </mesh>
          ) : (
            <>
              <mesh>
                <octahedronGeometry args={[1.5, 0]} />
                <meshStandardMaterial 
                  color="#3b82f6" 
                  wireframe 
                  emissive="#3b82f6" 
                  emissiveIntensity={0.5} 
                />
              </mesh>
              <mesh scale={0.5}>
                <sphereGeometry args={[1, 32, 32]} />
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1} />
              </mesh>
            </>
          )}
        </Float>
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={10} />
      </Canvas>
    </div>
  );
}
