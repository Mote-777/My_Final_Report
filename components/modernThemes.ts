import type { PptTheme } from '../types';

export const modernPalettes: PptTheme[] = [
  {
    key: 'mocha-mousse-2025',
    name: 'Mocha Mousse 2025 (Pantone)',
    palette: {
      primary: '#A67B5B',     // Pantone Mocha Mousse
      secondary: '#2C1810',   // Deep Chocolate
      accent: '#D4AF37',      // Gold Accent
      background: '#FAF7F5',  // Warm Cream
      text: '#2C1810',
      text_light: '#FAF7F5'
    }
  },
  {
    key: 'modern-energy',
    name: 'Modern Energy Burst',
    palette: {
      primary: '#4D74FF',     // Bright Blue 2025
      secondary: '#F96D00',   // Burnt Orange
      accent: '#000000',      // Pure Black
      background: '#FFFFFF',  // Clean White
      text: '#000000',
      text_light: '#FFFFFF'
    }
  },
  {
    key: 'dark-mode-premium',
    name: 'Dark Mode Premium',
    palette: {
      primary: '#6366F1',     // Indigo Purple
      secondary: '#10B981',   // Emerald Green
      accent: '#F59E0B',      // Amber
      background: '#0F172A',  // Dark Slate
      text: '#F8FAFC',
      text_light: '#F8FAFC'
    }
  },
  {
    key: 'nature-harmony',
    name: 'Nature Harmony 2025',
    palette: {
      primary: '#059669',     // Forest Green
      secondary: '#0EA5E9',   // Ocean Blue
      accent: '#D97706',      // Clay Orange
      background: '#ECFDF5',  // Mint Background
      text: '#065F46',
      text_light: '#FFFFFF'
    }
  },
  {
    key: 'seafoam-vintage',
    name: 'Seafoam Vintage Revival',
    palette: {
      primary: '#93E9BE',     // Seafoam Green
      secondary: '#2563EB',   // Royal Blue
      accent: '#DC2626',      // Ruby Red
      background: '#FFFBEB',  // Warm Ivory
      text: '#1F2937',
      text_light: '#FFFFFF'
    }
  },
  {
    key: 'gradient-sunset',
    name: 'Gradient Sunset Pro',
    palette: {
      primary: '#EC4899',     // Pink
      secondary: '#8B5CF6',   // Purple
      accent: '#F59E0B',      // Orange
      background: '#FDF2F8',  // Pink Tint
      text: '#831843',
      text_light: '#FFFFFF'
    }
  },
  {
    key: 'corporate-modern',
    name: 'Corporate Modern Elite',
    palette: {
      primary: '#1E40AF',     // Professional Blue
      secondary: '#059669',   // Success Green
      accent: '#DC2626',      // Alert Red
      background: '#F8FAFC',  // Cool Gray
      text: '#1E293B',
      text_light: '#FFFFFF'
    }
  },
  {
    key: 'neon-retro',
    name: 'Neon Retro 80s Revival',
    palette: {
      primary: '#EC4899',     // Hot Pink
      secondary: '#06B6D4',   // Cyan
      accent: '#FBBF24',      // Electric Yellow
      background: '#1F2937',  // Dark Gray
      text: '#F9FAFB',
      text_light: '#F9FAFB'
    }
  },
  {
    key: 'warm-earth-luxury',
    name: 'Warm Earth Luxury',
    palette: {
      primary: '#92400E',     // Amber Brown
      secondary: '#B45309',   // Cinnamon
      accent: '#D97706',      // Terracotta
      background: '#FFFBEB',  // Warm Cream
      text: '#451A03',
      text_light: '#FFFBEB'
    }
  },
  {
    key: 'tech-innovation',
    name: 'Tech Innovation 2025',
    palette: {
      primary: '#4338CA',     // Indigo
      secondary: '#7C3AED',   // Violet
      accent: '#06B6D4',      // Cyan
      background: '#F1F5F9',  // Tech Gray
      text: '#0F172A',
      text_light: '#FFFFFF'
    }
  },
  {
    key: 'minimalist-bold',
    name: 'Minimalist Bold',
    palette: {
      primary: '#000000',     // Pure Black
      secondary: '#EF4444',   // Red Accent
      accent: '#FBBF24',      // Yellow Pop
      background: '#FFFFFF',  // Pure White
      text: '#000000',
      text_light: '#FFFFFF'
    }
  },
  {
    key: 'gradient-ocean',
    name: 'Gradient Ocean Depths',
    palette: {
      primary: '#0EA5E9',     // Sky Blue
      secondary: '#1E40AF',   // Deep Blue
      accent: '#06B6D4',      // Turquoise
      background: '#F0F9FF',  // Light Blue Tint
      text: '#0C4A6E',
      text_light: '#FFFFFF'
    }
  }
];

export const modernThemeFeatures = {
  // Advanced design elements that can be generated with AI
  gradientBackgrounds: [
    'linear-gradient(135deg, {primary} 0%, {secondary} 100%)',
    'linear-gradient(45deg, {primary} 0%, {accent} 50%, {secondary} 100%)',
    'radial-gradient(circle at center, {primary} 0%, {secondary} 100%)',
    'conic-gradient(from 0deg, {primary}, {accent}, {secondary}, {primary})'
  ],
  
  // 3D and advanced visual styles for AI generation
  visualStyles: [
    '3D rendered with soft shadows and depth',
    'Glass morphism with transparency effects',
    'Neon glow with electric highlights',
    'Gradient mesh with flowing curves',
    'Isometric 3D perspective',
    'Duotone with halftone patterns',
    'Minimalist geometric shapes',
    'Abstract flowing particles'
  ],
  
  // Advanced typography treatments
  typographyEffects: [
    'Bold oversized headlines with gradient fills',
    'Typography with drop shadows and highlights',
    'Outlined text with neon glow effects',
    'Stacked typography with size variations',
    'Curved text following design elements'
  ]
};

// Helper function to apply gradient backgrounds to themes
export const getGradientStyle = (theme: PptTheme, gradientIndex = 0): string => {
  const gradient = modernThemeFeatures.gradientBackgrounds[gradientIndex % modernThemeFeatures.gradientBackgrounds.length];
  return gradient
    .replace(/{primary}/g, theme.palette.primary)
    .replace(/{secondary}/g, theme.palette.secondary)
    .replace(/{accent}/g, theme.palette.accent);
};

// Enhanced AI prompt generators for modern designs
export const getModernAIPrompts = (theme: PptTheme) => {
  const visualStyle = modernThemeFeatures.visualStyles[Math.floor(Math.random() * modernThemeFeatures.visualStyles.length)];
  const colors = `${theme.palette.primary}, ${theme.palette.secondary}, ${theme.palette.accent}`;
  
  return {
    iconPrompt: `Create a modern, ${visualStyle} icon using colors ${colors}. The design should be professional, visually striking, and incorporate 2025 design trends. Use advanced lighting, shadows, and contemporary aesthetic elements.`,
    
    backgroundPrompt: `Generate a sophisticated background design in ${visualStyle} style using the color palette ${colors}. Include subtle geometric patterns, gradient effects, and modern visual elements that enhance readability while maintaining professional appearance.`,
    
    decorativePrompt: `Design modern decorative elements in ${visualStyle} style with colors ${colors}. Create abstract shapes, flowing lines, or geometric patterns that can be used as accent elements in a professional presentation.`
  };
};